import { createContent, fetchContentList, useCurrentUser } from "@emdash-cms/admin";
import { useEffect, useState } from "react";

import { parse } from "../shared/json";
import "../shared/form.css";
import { SHEETS, start } from "../worksheet/sheets";
import "./admin.css";
import { BLOCKS, GROUPS, type Block } from "./blocks";

type Entry = Awaited<ReturnType<typeof fetchContentList>>["items"][number];
/** 列表上的一列：一個區塊或一張學習單 */
type Row = {
	key: string;
	title: string;
	path: string;
	collection: "blocks" | "worksheets";
	/** 還沒有自己的那一份時，新增用的內容 */
	create: () => Promise<Record<string, unknown>>;
};

/** 開始改之前，先帶入網站上現在的內容 */
async function current(block: Block) {
	const res = await fetch("/api/student.json");
	const live = res.ok ? ((await res.json()) as { blocks?: Record<string, object> }).blocks?.[block.id] : undefined;
	return { title: `${block.group}・${block.title}`, content: { block: block.id, content: { ...block.content, ...live } } };
}

const SECTIONS: { title: string; rows: Row[] }[] = [
	...GROUPS.map((g) => ({
		title: g,
		rows: BLOCKS.filter((b) => b.group === g).map((b) => ({
			key: b.id,
			title: b.title,
			path: b.path,
			collection: "blocks" as const,
			create: () => current(b),
		})),
	})),
	{
		title: "學習單",
		rows: SHEETS.map((s) => ({
			key: s.id,
			title: s.title,
			path: s.path,
			collection: "worksheets" as const,
			create: async () => ({ title: s.title, answers: start(s) }),
		})),
	},
];

async function load(collection: Row["collection"]) {
	const all: Entry[] = [];
	let cursor: string | undefined;
	do {
		const page = await fetchContentList(collection, { limit: 100, cursor });
		all.push(...page.items);
		cursor = page.nextCursor;
	} while (cursor);
	return all;
}
const loadAll = async () => {
	const [blocks, worksheets] = await Promise.all([load("blocks"), load("worksheets")]);
	return { blocks, worksheets };
};
type Entries = Awaited<ReturnType<typeof loadAll>>;

const keyOf = (row: Row, e: Entry) => (row.collection === "blocks" ? parse(e.data.content).block : parse(e.data.answers).sheet);
const newest = (list: Entry[], by: "liveRevisionId" | "updatedAt") =>
	[...list].sort((a, b) => (b[by] ?? "").localeCompare(a[by] ?? ""))[0] as Entry | undefined;

/** live：網站現在用的那一份；mine：按「編輯」會打開的那一份（作者只能改自己的，編輯和管理員都能改） */
function find(row: Row, entries: Entries, user: { id: string; role: number }) {
	const same = entries[row.collection].filter((e) => keyOf(row, e) === row.key);
	const live = newest(same.filter((e) => e.status === "published"), "liveRevisionId");
	const can = same.filter((e) => e.authorId === user.id || user.role >= 40);
	return { live, mine: can.find((e) => e === live) ?? newest(can, "updatedAt") };
}

function status(live: Entry | undefined, mine: Entry | undefined) {
	const pending = mine && (mine.status !== "published" || (mine.draftRevisionId && mine.draftRevisionId !== mine.liveRevisionId));
	if (pending) return { kind: "draft", text: live ? "已發佈，有修改還沒發佈" : "寫到一半，還沒發佈" };
	if (live) return { kind: "live", text: live === mine ? "已發佈" : "已發佈（別人寫的）" };
	return null;
}

/** 後台的「編輯網站」：網站上可以改的地方都在這裡，點「編輯」就能開始 */
export function Overview() {
	const { data: user } = useCurrentUser();
	const [entries, setEntries] = useState<Entries | null>(null);
	const [error, setError] = useState("");
	const [busy, setBusy] = useState("");

	useEffect(() => {
		let on = true;
		loadAll().then(
			(e) => on && setEntries(e),
			() => on && setError("讀不到內容，請重新整理再試一次。"),
		);
		return () => {
			on = false;
		};
	}, []);

	const edit = async (row: Row) => {
		if (!user) return;
		setBusy(row.key);
		setError("");
		try {
			// 按下去的時候重新讀一次，避免同一個區塊新增兩份
			const { mine } = find(row, await loadAll(), user);
			const id = mine?.id ?? (await createContent(row.collection, { data: await row.create() })).id;
			window.location.assign(`/_emdash/admin/content/${row.collection}/${id}`);
		} catch {
			setBusy("");
			setError(`「${row.title}」打不開，請再試一次。`);
		}
	};

	return (
		<div className="ws site-overview">
			<header>
				<h1>編輯網站</h1>
				<p className="ws-hint">選一個地方按「編輯」。「儲存」只有後台看得到，按「發佈」以後網站才會更新，所有人都看得到。</p>
			</header>
			{error ? <p role="alert">{error}</p> : null}
			{SECTIONS.map((s) => (
				<section key={s.title}>
					<h2>{s.title}</h2>
					<ul className="site-rows">
						{s.rows.map((row) => {
							const found = entries && user ? find(row, entries, user) : null;
							const state = found && status(found.live, found.mine);
							return (
								<li key={row.key}>
									<span className="site-row-title">{row.title}</span>
									{state ? (
										<span className="site-state" data-kind={state.kind}>
											{state.text}
										</span>
									) : null}
									<a href={row.path} target="_blank" rel="noreferrer" aria-label={`看網站上的「${row.title}」`}>
										看網站
									</a>
									<button type="button" disabled={!found || !!busy} onClick={() => edit(row)} aria-label={`編輯「${row.title}」`}>
										{busy === row.key ? "打開中…" : "編輯"}
									</button>
								</li>
							);
						})}
					</ul>
				</section>
			))}
		</div>
	);
}

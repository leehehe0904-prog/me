import { useId, type ReactNode } from "react";

import "../shared/form.css";
import { anything, filled, has, parse, SHEETS, start, type Item, type Saved } from "./sheets";

const GROUPS = [...new Set(SHEETS.map((s) => s.group))];
const LETTERS = "ABCDEFGH";

function isAnswered(it: Item, d: Saved) {
	if (it.kind === "text") return filled(d.a?.[it.id]);
	if (it.kind === "card") return !!it.fields?.some((f) => filled(d.a?.[`${it.id}.${f.id}`]));
	return !!(it.items ?? it.rows)?.every((_, i) => has(d.m?.[it.id]?.[i]));
}

type Props = { value: unknown; onChange: (value: unknown) => void; label: string; id: string };

function Worksheet({ value, onChange, label, id }: Props) {
	const saved = parse(value);
	const sheet = SHEETS.find((s) => s.id === saved.sheet);

	if (!sheet)
		return (
			<div className="ws" id={id}>
				<p className="ws-title">要寫哪一張學習單？</p>
				{GROUPS.map((g) => (
					<div key={g}>
						<p className="ws-hint">{g}</p>
						<div className="ws-sheets">
							{SHEETS.filter((s) => s.group === g).map((s) => (
								<button key={s.id} type="button" onClick={() => onChange(start(s))}>
									{s.title}
								</button>
							))}
						</div>
					</div>
				))}
			</div>
		);

	const save = (patch: Partial<Saved>) => onChange({ ...saved, ...patch });
	const setText = (k: string, text: string) => save({ a: { ...saved.a, [k]: text } });
	const setPick = (k: string, row: number, v: number) => save({ m: { ...saved.m, [k]: { ...saved.m?.[k], [row]: v } } });
	const change = () => {
		if (!anything(saved) || window.confirm("換一張學習單，這一頁寫好的答案會清掉。確定要換嗎？")) onChange(null);
	};

	const all = sheet.parts.flatMap((p) => p.items ?? []);
	const numbers = new Map(all.map((it, i) => [it.id, i + 1]));
	const look = (
		<a href={sheet.path} target="_blank" rel="noreferrer">
			看圖片和影片（開新分頁）
		</a>
	);

	return (
		<div className="ws" id={id} role="group" aria-label={label}>
			<div className="ws-top">
				<p className="ws-title">{sheet.title}</p>
				<button type="button" className="ws-link" onClick={change}>
					換一張
				</button>
				<a href={sheet.path} target="_blank" rel="noreferrer">
					網站上的這一張
				</a>
				<span className="ws-hint">
					已完成 {all.filter((it) => isAnswered(it, saved)).length} / {all.length} 題
				</span>
			</div>
			<div className="ws-who">
				<label>
					姓名
					<input type="text" value={saved.name ?? ""} onChange={(e) => save({ name: e.target.value })} />
				</label>
				<label>
					日期
					<input type="date" value={saved.date ?? ""} onChange={(e) => save({ date: e.target.value })} />
				</label>
			</div>

			{all.some((it) => it.starters?.length) ? (
				<p className="ws-hint">寫字的題目不用寫很長。卡住的時候點一下「句子開頭」，再接著寫下去。</p>
			) : null}

			{sheet.parts.map((part) => (
				<section key={part.id}>
					<h3>
						{part.no}、{part.title}
					</h3>
					{part.lead ? <p className="ws-hint">{part.lead}</p> : null}
					{part.look ? <p className="ws-hint">{look}</p> : null}

					{part.items?.map((it) => (
						<Question key={it.id} no={numbers.get(it.id) ?? 0} it={it} look={it.look ? look : null}>
							{(qid) =>
								it.kind === "text" ? (
									<>
										{it.starters?.length ? (
											<div className="ws-starters">
												<span className="ws-hint">句子開頭</span>
												{it.starters.map((s) => (
													<button
														key={s}
														type="button"
														onClick={() => {
															const cur = (saved.a?.[it.id] ?? "").trimEnd();
															setText(it.id, cur ? `${cur}\n${s}` : s);
															document.getElementById(`${qid}-a`)?.focus();
														}}
													>
														{s}…
													</button>
												))}
											</div>
										) : null}
										<textarea
											id={`${qid}-a`}
											aria-labelledby={qid}
											rows={Math.max(it.lines ?? 3, 2)}
											placeholder="寫在這裡"
											value={saved.a?.[it.id] ?? ""}
											onChange={(e) => setText(it.id, e.target.value)}
										/>
									</>
								) : it.kind === "card" ? (
									it.fields?.map((f) => (
										<label key={f.id} className="ws-field">
											{f.label}
											<textarea
												rows={f.lines ?? 1}
												placeholder={f.placeholder}
												value={saved.a?.[`${it.id}.${f.id}`] ?? ""}
												onChange={(e) => setText(`${it.id}.${f.id}`, e.target.value)}
											/>
										</label>
									))
								) : it.kind === "pick" ? (
									<Choices
										rows={it.rows ?? []}
										options={it.options ?? []}
										picked={saved.m?.[it.id]}
										onPick={(r, v) => setPick(it.id, r, v)}
									/>
								) : (
									<Selects it={it} picked={saved.m?.[it.id] ?? {}} onPick={(r, v) => setPick(it.id, r, v)} />
								)
							}
						</Question>
					))}

					{part.checks ? (
						<Choices
							rows={part.checks}
							options={sheet.levels}
							picked={saved.c}
							onPick={(r, v) => save({ c: { ...saved.c, [r]: v } })}
						/>
					) : null}
				</section>
			))}
		</div>
	);
}

function Question({ no, it, look, children }: { no: number; it: Item; look: ReactNode; children: (qid: string) => ReactNode }) {
	const qid = useId();
	return (
		<div className="ws-q" role="group" aria-labelledby={qid}>
			<p id={qid} className="ws-qtext">
				{no}. {it.q}
			</p>
			{it.hint ? <p className="ws-hint">提示：{it.hint}</p> : null}
			{look ? <p className="ws-hint">{look}</p> : null}
			{children(qid)}
		</div>
	);
}

type PickProps = { picked: Record<string, number> | undefined; onPick: (row: number, v: number) => void };

/** 排順序（填 1～n）和連連看（選代號） */
function Selects({ it, picked = {}, onPick }: PickProps & { it: Item }) {
	const order = it.kind === "order";
	const rows = it.items ?? it.rows ?? [];
	const options = order ? rows.map((_, k) => [k + 1, String(k + 1)] as const) : (it.options ?? []).map((o, k) => [k, `${LETTERS[k]}　${o}`] as const);
	const used = rows.map((_, i) => picked[i]).filter(has);
	return (
		<ul className="ws-rows" data-kind={it.kind}>
			{rows.map((row, i) => (
				<li key={row}>
					<label>
						<select value={picked[i] ?? -1} onChange={(e) => onPick(i, Number(e.target.value))}>
							<option value={-1}>{order ? "?" : "選一個…"}</option>
							{options.map(([v, text]) => (
								<option key={v} value={v}>
									{text}
								</option>
							))}
						</select>
						<span>{row}</span>
					</label>
					{order && has(picked[i]) && used.filter((v) => v === picked[i]).length > 1 ? (
						<b className="ws-dup">號碼重複了</b>
					) : null}
				</li>
			))}
		</ul>
	);
}

/** 每一列圈一個：選一選和自我檢核；再按一次取消 */
function Choices({ rows, options, picked = {}, onPick }: PickProps & { rows: string[]; options: string[] }) {
	return (
		<ul className="ws-rows" data-kind="pick">
			{rows.map((row, i) => (
				<li key={row}>
					<span>{row}</span>
					<span className="ws-options">
						{options.map((o, k) => (
							<button
								key={o}
								type="button"
								aria-pressed={picked[i] === k}
								aria-label={`${row}：${o}`}
								onClick={() => onPick(i, picked[i] === k ? -1 : k)}
							>
								{o}
							</button>
						))}
					</span>
				</li>
			))}
		</ul>
	);
}

export const fields = { answers: Worksheet };

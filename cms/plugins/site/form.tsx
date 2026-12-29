import { MediaPickerModal } from "@emdash-cms/admin";
import { useId, useState } from "react";

import { parse } from "../shared/json";
import "../shared/form.css";
import "./admin.css";
import { BLOCKS, findBlock, GROUPS, MEDIA, type Content, type Field, type Fields, type SavedBlock } from "./blocks";

type Props = { value: unknown; onChange: (value: unknown) => void; label: string; id: string };

/** 一個區塊的編輯表單，照 blocks.json 的欄位定義自動產生 */
export function BlockForm({ value, onChange, label, id }: Props) {
	const saved = parse(value) as SavedBlock;
	const block = findBlock(saved.block);

	// 從「編輯網站」進來時已經選好了；直接按「新增」才會看到這個畫面
	if (!block)
		return (
			<div className="ws" id={id}>
				<p className="ws-title">要改哪一個區塊？</p>
				{GROUPS.map((g) => (
					<div key={g}>
						<p className="ws-hint">{g}</p>
						<div className="ws-sheets">
							{BLOCKS.filter((b) => b.group === g).map((b) => (
								<button key={b.id} type="button" onClick={() => onChange({ block: b.id, content: b.content })}>
									{b.title}
								</button>
							))}
						</div>
					</div>
				))}
			</div>
		);

	const content = { ...block.content, ...saved.content };
	const reset = () => {
		if (window.confirm("要換回網站原本的內容嗎？這一頁改過的字會不見。")) onChange({ block: block.id, content: block.content });
	};

	return (
		<div className="ws" id={id} role="group" aria-label={label}>
			<div className="ws-top">
				<p className="ws-title">
					{block.group}・{block.title}
				</p>
				<a href={block.path} target="_blank" rel="noreferrer">
					看網站
				</a>
				<button type="button" className="ws-link" onClick={reset}>
					換回原本的內容
				</button>
			</div>
			<FieldSet fields={block.fields} content={content} onChange={(c) => onChange({ block: block.id, content: c })} />
		</div>
	);
}

function FieldSet({ fields, content, onChange }: { fields: Fields; content: Content; onChange: (c: Content) => void }) {
	return Object.entries(fields).map(([key, field]) => (
		<FieldInput key={key} field={field} value={content[key]} onChange={(v) => onChange({ ...content, [key]: v })} />
	));
}

type InputProps = { field: Field; value: unknown; onChange: (v: unknown) => void };

const text = (v: unknown) => (typeof v === "string" ? v : "");

function FieldInput({ field, value, onChange }: InputProps) {
	const id = useId();
	const hint = [field.hint, field.optional ? "可以留白" : ""].filter(Boolean).join("。");
	const head = (
		<>
			<span className="site-label">{field.label}</span>
			{hint ? (
				<span className="ws-hint" id={`${id}-hint`}>
					{hint}
				</span>
			) : null}
		</>
	);
	if (field.kind === "list" || field.kind === "picture")
		return (
			<div className="site-field" role="group" aria-label={field.label}>
				{head}
				{field.kind === "list" ? (
					<ListInput field={field} value={value} onChange={onChange} />
				) : (
					<PictureInput field={field} value={value} onChange={onChange} />
				)}
			</div>
		);

	const common = { id, "aria-describedby": hint ? `${id}-hint` : undefined };
	return (
		<div className="site-field">
			<label htmlFor={id}>{head}</label>
			{field.kind === "text" ? (
				<textarea {...common} rows={3} value={text(value)} onChange={(e) => onChange(e.target.value)} />
			) : field.kind === "lines" ? (
				<textarea
					{...common}
					rows={3}
					value={Array.isArray(value) ? value.join("\n") : ""}
					onChange={(e) => onChange(e.target.value.split("\n"))}
				/>
			) : field.kind === "choice" ? (
				<select {...common} value={text(value)} onChange={(e) => onChange(e.target.value)}>
					{Object.entries(field.options ?? {}).map(([v, name]) => (
						<option key={v} value={v}>
							{name}
						</option>
					))}
				</select>
			) : (
				<input
					{...common}
					type={field.kind === "link" ? "url" : "text"}
					placeholder={field.kind === "link" ? "https://" : undefined}
					value={text(value)}
					onChange={(e) => onChange(e.target.value)}
				/>
			)}
		</div>
	);
}

const blank = (f: Field) =>
	f.kind === "list" || f.kind === "lines" ? [] : f.kind === "picture" ? null : f.kind === "choice" ? Object.keys(f.options ?? {})[0] : "";

/** 可以新增、刪除、換順序的清單，一次打開一項 */
function ListInput({ field, value, onChange }: InputProps) {
	const items = Array.isArray(value) ? (value as Content[]) : [];
	const fields = field.fields ?? {};
	const [open, setOpen] = useState(-1);

	const textKeys = Object.keys(fields).filter((k) => fields[k].kind === "line" || fields[k].kind === "text");
	const texts = (it: Content) => textKeys.map((k) => text(it[k]).trim()).filter(Boolean);
	const nameOf = (it: Content, i: number) => texts(it)[0] ?? `新的${field.item}（第 ${i + 1} 個）`;
	const written = (it: Content) =>
		Object.keys(fields).some((k) => {
			const v = it[k];
			return fields[k].kind !== "choice" && (typeof v === "string" ? v.trim() : Array.isArray(v) ? v.length : v);
		});

	const move = (from: number, to: number) => {
		const next = [...items];
		next.splice(to, 0, ...next.splice(from, 1));
		onChange(next);
		setOpen(open === from ? to : open === to ? from : open);
	};
	const remove = (i: number) => {
		if (written(items[i]) && !window.confirm(`要刪除「${nameOf(items[i], i)}」嗎？`)) return;
		onChange(items.filter((_, n) => n !== i));
		setOpen(open === i ? -1 : open > i ? open - 1 : open);
	};
	const add = () => {
		onChange([...items, Object.fromEntries(Object.entries(fields).map(([k, f]) => [k, blank(f)]))]);
		setOpen(items.length);
	};

	return (
		<>
			{items.length ? (
				<ol className="site-list">
					{items.map((it, i) => {
						const name = nameOf(it, i);
						return (
							<li key={i} data-open={open === i}>
								<div className="site-row">
									<button type="button" className="site-name" aria-expanded={open === i} onClick={() => setOpen(open === i ? -1 : i)}>
										<span aria-hidden="true">{open === i ? "▾" : "▸"}</span>
										<span>
											{name}
											{open !== i && texts(it)[1] ? <span className="ws-hint">{texts(it)[1]}</span> : null}
										</span>
									</button>
									<button type="button" disabled={i === 0} onClick={() => move(i, i - 1)} aria-label={`把「${name}」往上移`}>
										↑
									</button>
									<button
										type="button"
										disabled={i === items.length - 1}
										onClick={() => move(i, i + 1)}
										aria-label={`把「${name}」往下移`}
									>
										↓
									</button>
									<button type="button" onClick={() => remove(i)} aria-label={`刪除「${name}」`}>
										刪除
									</button>
								</div>
								{open === i ? (
									<div className="site-item">
										<FieldSet fields={fields} content={it} onChange={(c) => onChange(items.map((x, n) => (n === i ? c : x)))} />
									</div>
								) : null}
							</li>
						);
					})}
				</ol>
			) : null}
			<button type="button" className="site-add" onClick={add}>
				＋ 新增{field.item}
			</button>
		</>
	);
}

function PictureInput({ field, value, onChange }: InputProps) {
	const [open, setOpen] = useState(false);
	const { url, asset } = parse(value) as { url?: string; asset?: string };
	return (
		<div className="site-picture">
			{url ? <img src={url} alt="" /> : asset ? <span className="ws-hint">網站原本的圖片（{asset}）</span> : null}
			<button type="button" onClick={() => setOpen(true)}>
				{url || asset ? "換一張" : "選圖片"}
			</button>
			{url || asset ? (
				<button type="button" onClick={() => onChange(null)}>
					拿掉
				</button>
			) : null}
			<MediaPickerModal
				open={open}
				onOpenChange={setOpen}
				title={field.label}
				mimeTypeFilter="image/"
				mediaKind="image"
				hideUrlInput
				localOnly
				onSelect={(m) => {
					setOpen(false);
					const picked = m.url.startsWith(MEDIA) ? m.url : m.storageKey && MEDIA + m.storageKey;
					if (picked) onChange({ url: picked, width: m.width, height: m.height });
				}}
			/>
		</div>
	);
}

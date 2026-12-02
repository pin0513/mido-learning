"use client";

import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState, type ComponentProps } from "react";
import Link from "next/link";
import { recordPageView } from "@/lib/api/analytics";
import type { DisciplineGlyph, HomeBranch, HomeDiagram, HomeModel, HomeNode, HomeTask, TaskCross } from "@/lib/kp/home-diagram";
import { readHomeState, type HomeState } from "@/lib/kp/home-state";
import { rebaseHomeHref } from "@/lib/kp/landing";
import { routeWires, type WireBox, type WireJoint, type WirePath } from "@/lib/kp/home-wires";
import "./home-v2.css";

const TONE = { norm: "#3a3834", hi: "#e4571e", dim: "#cfcbc3" } as const;
const PARENT_TIP = "國小的點，孩子可以自己先看；高中、大學的點，適合大人陪著讀，或自己先讀。";
const SOFT_TIP = "每個點都附一個看得到的檢核，例如錄一分鐘影片、數幾次「我聽到你說」。國小的點適合全家一起做，大人也輪一次；高中、大學的點，大人可以自己先讀。";
const ZH_TIP = "每個點都附一個看得到的檢核，例如抽一段標點、寫出生字或造句。上台說話和簡報放在「溝通與解決問題」，這裡專心把文字寫對、寫清楚。";
const EN_TIP = "英文每一步都標出對照的檢定或讀本程度，檢核盡量用官方練習題，分數只當官方公布的數字；學段對應是建議，每個孩子的快慢本來就不同。";
const JA_TIP = "日文對照的是 JLPT 級數，不寫分數。檢核用家裡做得到的事，例如念出假名、說一句招呼。學段對應是建議，每個孩子的快慢本來就不同。";
const EN_NOTE = "學段和全民英檢、多益、托福、美國年級的對應，是本站的學習建議，不是官方換算。";
const JA_NOTE = "學段和 JLPT 級數的對應，是本站的學習建議，不是官方換算。";
const GoContext = createContext<(href: string) => void>(() => {});
/** 學門總圖的公開網址。旗標關閉時是 /，連結原樣不動；三分天下首頁打開時是 KP_DISCIPLINE_HOME_PATH。 */
const BaseContext = createContext("/");

function QueryLink({ href: raw, onClick, ...rest }: ComponentProps<typeof Link>) {
  const go = useContext(GoContext);
  const base = useContext(BaseContext);
  const href = typeof raw === "string" ? rebaseHomeHref(raw, base) : raw;
  return (
    <Link
      href={href}
      scroll={false}
      onClick={(event) => {
        onClick?.(event);
        if (event.defaultPrevented) return;
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
        event.preventDefault();
        go(typeof href === "string" ? href : href.pathname ?? "/");
      }}
      {...rest}
    />
  );
}

interface Box {
  x: number;
  y: number;
  left: number;
  right: number;
  top: number;
  bottom: number;
}

function useBoxes(key: string) {
  const root = useRef<HTMLDivElement>(null);
  const [boxes, setBoxes] = useState<Record<string, Box>>({});
  useLayoutEffect(() => {
    const host = root.current;
    if (!host) return;
    const read = () => {
      const current = root.current;
      if (!current) return;
      const bounds = current.getBoundingClientRect();
      if (bounds.width < 2) return;
      const next: Record<string, Box> = {};
      current.querySelectorAll<HTMLElement>("[data-anchor]").forEach((node) => {
        const id = node.dataset.anchor;
        if (!id) return;
        const rect = node.getBoundingClientRect();
        next[id] = {
          x: Math.round(rect.left + rect.width / 2 - bounds.left),
          y: Math.round(rect.top + rect.height / 2 - bounds.top),
          left: Math.round(rect.left - bounds.left),
          right: Math.round(rect.right - bounds.left),
          top: Math.round(rect.top - bounds.top),
          bottom: Math.round(rect.bottom - bounds.top),
        };
      });
      setBoxes((prev) => (JSON.stringify(prev) === JSON.stringify(next) ? prev : next));
    };
    read();
    const frame = window.requestAnimationFrame(read);
    const observer = new ResizeObserver(read);
    observer.observe(host);
    window.addEventListener("resize", read);
    return () => {
      window.cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("resize", read);
    };
  }, [key]);
  return { root, boxes };
}

function Glyph({ name, size = 18, color = "#1d1c1a" }: { name: DisciplineGlyph; size?: number; color?: string }) {
  const common = { width: size, height: size, viewBox: `0 0 ${size} ${size}`, "aria-hidden": true as const, className: "hv2-gl" };
  if (name === "square") {
    return <svg {...common}><rect x="3" y="3" width={size - 6} height={size - 6} rx="2" fill={color} /></svg>;
  }
  if (name === "circle") {
    return <svg {...common}><circle cx={size / 2} cy={size / 2} r={size / 2 - 3} fill={color} /></svg>;
  }
  if (name === "triangle") {
    return <svg {...common}><path d={`M${size / 2} 3 L${size - 3} ${size - 3} L3 ${size - 3} Z`} fill={color} /></svg>;
  }
  if (name === "pentagon") {
    const cx = size / 2;
    const cy = size / 2;
    const radius = size / 2 - 2;
    const points = Array.from({ length: 5 }, (_, index) => {
      const angle = -Math.PI / 2 + index * ((Math.PI * 2) / 5);
      return `${cx + radius * Math.cos(angle)},${cy + radius * Math.sin(angle)}`;
    }).join(" ");
    return <svg {...common}><polygon points={points} fill={color} /></svg>;
  }
  if (name === "bubble") {
    return (
      <svg {...common}>
        <path
          d={`M4 3.5 H${size - 4} Q${size - 2} 3.5 ${size - 2} 5.5 V${size - 8} Q${size - 2} ${size - 6} ${size - 4} ${size - 6} H${size * 0.42} L${size * 0.28} ${size - 2} V${size - 6} H4 Q2 ${size - 6} 2 ${size - 8} V5.5 Q2 3.5 4 3.5 Z`}
          fill={color}
        />
      </svg>
    );
  }
  return <svg {...common}><path d={`M${size / 2} 2.5 L${size - 2.5} ${size / 2} L${size / 2} ${size - 2.5} L2.5 ${size / 2} Z`} fill={color} /></svg>;
}

function titleParts(text: string): string[] {
  const parts: string[] = [];
  let buffer = "";
  for (const char of text) {
    buffer += char;
    if (char === "：") {
      parts.push(buffer);
      buffer = "";
    }
  }
  if (buffer) parts.push(buffer);
  return parts;
}

function questionParts(text: string): string[] {
  const parts: string[] = [];
  let buffer = "";
  let quoted = false;
  for (const char of text) {
    buffer += char;
    if (char === "「") quoted = true;
    else if (char === "」") quoted = false;
    else if (!quoted && (char === "，" || char === "？")) {
      parts.push(buffer);
      buffer = "";
    }
  }
  if (buffer) parts.push(buffer);
  return parts;
}

function Segments({ text, mode }: { text: string; mode: "title" | "question" }) {
  const parts = mode === "title" ? titleParts(text) : questionParts(text);
  return parts.map((part, index) => (
    <span className="ss-tseg" key={`${index}-${part}`}>{part}</span>
  ));
}

function Logo() {
  return (
    <svg viewBox="0 0 30 30" aria-hidden="true">
      <rect x="1.5" y="1.5" width="27" height="27" rx="15" fill="#1d1c1a" />
      <path d="M15 7 V23" stroke="#e4571e" strokeWidth="2.6" />
      <circle cx="15" cy="9" r="3" fill="#fff" />
      <circle cx="15" cy="21" r="3" fill="#fff" />
    </svg>
  );
}

function HeroDeco() {
  const stems = [24, 84, 144, 204];
  return (
    <svg className="hv2-deco" width="240" height="92" viewBox="0 0 240 92" aria-hidden="true">
      <path d="M4 46 H236" stroke="#d3cfc6" strokeWidth="2" />
      {stems.map((x, index) => {
        const y = index % 2 ? 20 : 72;
        return (
          <g key={x}>
            <path d={`M${x} 46 V${y}`} stroke="#d3cfc6" strokeWidth="2" />
            <circle cx={x} cy={y} r="8" fill="#fff" stroke="#1d1c1a" strokeWidth="2.5" />
            <circle cx={x} cy={y} r="3.5" fill="#e4571e" />
            <circle cx={x} cy="46" r="4" fill="#3a3834" />
          </g>
        );
      })}
    </svg>
  );
}

function FooterLine() {
  const ticks = [];
  for (let x = 30, index = 0; x < 1180; x += 64, index += 1) {
    const up = index % 3 !== 1;
    const y = up ? 12 : 60;
    const accent = index % 4 === 0;
    ticks.push(
      <g key={x}>
        <path d={`M${x} 36 V${y}`} stroke="#d3cfc6" strokeWidth="1.6" />
        <circle cx={x} cy={y} r="6" fill="none" stroke={accent ? "#e4571e" : "#d3cfc6"} strokeOpacity={accent ? 0.7 : 1} strokeWidth="2" />
        <circle cx={x} cy="36" r="3" fill="#d3cfc6" />
      </g>,
    );
  }
  return (
    <div className="hv2-footline">
      <svg width="1200" height="72" viewBox="0 0 1200 72" aria-hidden="true">
        <path d="M0 36 H1200" stroke="#d3cfc6" strokeWidth="2" />
        {ticks}
      </svg>
    </div>
  );
}

function WireLayer({ prefix, paths, joints, ghost }: { prefix: string; paths: WirePath[]; joints: WireJoint[]; ghost?: string }) {
  return (
    <svg className="hv2-wires" aria-hidden="true">
      <defs>
        {(["norm", "hi", "dim"] as const).map((tone) => (
          <marker key={tone} id={`${prefix}-${tone}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M1 1 L9 5 L1 9" fill="none" stroke={TONE[tone]} strokeWidth="2" />
          </marker>
        ))}
      </defs>
      {ghost ? <path d={ghost} fill="none" stroke="#d9d5cc" strokeWidth="2.5" strokeDasharray="6 6" /> : null}
      {paths.map((path, index) => (
        <path
          key={`${path.d}-${index}`}
          d={path.d}
          fill="none"
          stroke={TONE[path.tone]}
          strokeWidth="2.5"
          markerEnd={path.head ? `url(#${prefix}-${path.tone})` : undefined}
        />
      ))}
      {joints.map((joint, index) => (
        <circle key={`${joint.x}-${joint.y}-${index}`} cx={joint.x} cy={joint.y} r="4.5" fill={TONE[joint.tone]} />
      ))}
    </svg>
  );
}

function glyphOf(model: HomeModel, mention: string): DisciplineGlyph {
  return model.disciplines.find((item) => item.mention === mention)?.glyph ?? "circle";
}

function NodeDetail({ node, model, homeHref }: { node: HomeNode; model: HomeModel; homeHref: string }) {
  return (
    <div className="hv2-det" data-testid="node-detail">
      <div className="hv2-bk">
        <QueryLink className="hv2-backtext" href={homeHref}>← 回到目前任務</QueryLink>
        <QueryLink className="hv2-x" href={homeHref} aria-label="關閉">×</QueryLink>
      </div>
      <div className="hv2-stg">{node.stageName} · {node.grades}</div>
      <h3>{node.title}</h3>
      <p className="hv2-idea">{node.idea}</p>
      <div className="hv2-rel">
        {node.prerequisites.map((item, index) => (
          <div key={item.href}><b>{index === 0 ? "先學" : ""}</b>{item.title} · {item.stageName}</div>
        ))}
        {node.next ? <div><b>接下來</b>{node.next.title} · {node.next.stageName}</div> : null}
      </div>
      {node.question ? <div className="hv2-q">想一想：{node.question}</div> : null}
      <div className="hv2-acts">
        {node.pageHref ? <Link className="hv2-btn hv2-btn-pri" href={node.pageHref}>開始學</Link> : null}
        <QueryLink className="hv2-btn hv2-btn-sec" href="/?view=task">加入目前任務</QueryLink>
      </div>
      {node.also.length > 0 ? (
        <p className="hv2-xd">
          這一課也連到
          {node.also.map((mention) => (
            <span key={mention}> <Glyph name={glyphOf(model, mention)} size={14} color="#57544e" /> {mention}</span>
          ))}
          ，在「目前任務」裡看。
        </p>
      ) : null}
    </div>
  );
}

function TaskCard({ task }: { task: HomeTask }) {
  return (
    <div className="hv2-card" data-testid="task-card">
      <h3>目前任務：{task.title}</h3>
      <p className="hv2-sub">{task.summary}</p>
      <ol className="hv2-tl">
        {task.steps.map((step) => (
          <li key={step.id}><i>{step.index}</i><b>{step.title}</b><span>{step.stageName}</span></li>
        ))}
      </ol>
      {task.uses.length > 0 ? (
        <div className="hv2-uses">
          途中也會用到
          {task.uses.map((item) => (
            <span key={item.mention}> <Glyph name={item.glyph} size={14} color="#57544e" /> {item.mention}</span>
          ))}
        </div>
      ) : null}
      <QueryLink className="hv2-btn hv2-btn-pri hv2-btn-block" href="/?view=task">打開任務圖</QueryLink>
    </div>
  );
}

function StageDiagram({
  model,
  diagram,
  selected,
  disciplineTitle,
  readyTitle,
  readyHref,
  segmented,
}: {
  model: HomeModel;
  diagram: HomeDiagram;
  selected: HomeNode | null;
  disciplineTitle: string;
  readyTitle: string;
  readyHref: string;
  segmented: boolean;
}) {
  const { root, boxes } = useBoxes(`${diagram.id}:${selected?.id ?? ""}`);
  const placed = diagram.nodes.flatMap((node) => {
    const box = boxes[node.id];
    return box ? [{ id: node.id, x: box.x, y: box.y }] : [];
  });
  const avoid: WireBox[] = model.stages.flatMap((stage) => {
    const box = boxes[`col-${stage.id}`];
    return box ? [{ left: box.left, top: box.top, right: box.right, bottom: box.bottom }] : [];
  });
  const detail = boxes.detail;
  if (detail && detail.bottom - detail.top > 8) avoid.push(detail);
  const routed = routeWires(placed, diagram.edges, selected?.id ?? null, { avoid });
  const homeHref = diagram.branchId ? `/?d=${diagram.id}&b=${diagram.branchId}` : `/?d=${diagram.id}`;
  const previousOf = new Map(diagram.nodes.slice(1).map((node, index) => [node.id, diagram.nodes[index]]));

  return (
    <div className="hv2-diagram" ref={root} data-testid="stage-diagram">
      {model.stages.map((stage) => {
        const nodes = diagram.nodes.filter((node) => node.stageId === stage.id);
        const open = selected?.stageId === stage.id;
        return (
          <div className={`${open ? "hv2-zone is-open" : "hv2-zone"}${diagram.id === "language" ? " yw-zone" : ""}`} key={stage.id}>
            <div className="hv2-labelcol" data-testid="stage-label-column" data-anchor={`col-${stage.id}`}>
              <div className="hv2-zl" data-testid="stage-label" data-anchor={`label-${stage.id}`}>
                {stage.name}
                <small>{diagram.stageNotes?.[stage.id]?.grades ?? stage.grades}</small>
                {diagram.stageNotes?.[stage.id]?.lines.map((line) => <small className="yw-cap" key={line}>{line}</small>)}
              </div>
            </div>
            <div className="hv2-band">
              {nodes.length === 0 ? <span className="hv2-ghost" /> : null}
              {nodes.map((node) => {
                const previous = previousOf.get(node.id);
                const learned = node.prerequisites
                  .filter((item) => !previous || item.title !== previous.title || item.stageName !== previous.stageName)
                  .map((item) => item.title);
                const nodeHref = `/?d=${diagram.id}${diagram.branchId ? `&b=${diagram.branchId}` : ""}&kp=${encodeURIComponent(node.id)}`;
                const nodeClass = `hv2-node${selected?.id === node.id ? " is-on" : ""}${selected && selected.id !== node.id ? " is-dim" : ""}`;
                const priors = node.priors.length > 0 ? (
                  <small className="hv2-prior ss-prior">
                    <span className="ss-pk">先學：</span>
                    <span className="ss-pl">
                      {node.priors.map((prior) => (
                        prior.href ? (
                          <QueryLink key={prior.id} href={prior.href}><Segments text={prior.label} mode="title" /></QueryLink>
                        ) : (
                          <span key={prior.id} data-testid="prior-pending"><Segments text={prior.label} mode="title" /></span>
                        )
                      ))}
                    </span>
                  </small>
                ) : learned.length > 0 ? (
                  <small className="hv2-prior">先學：{learned.join("、")}</small>
                ) : null;
                const title = (
                  <>
                    {node.badge ? <small className="yw-share">{node.badge}</small> : null}
                    <b>{segmented ? <Segments text={node.title} mode="title" /> : node.title}</b>
                    {node.question ? <span>{segmented ? <Segments text={node.question} mode="question" /> : node.question}</span> : null}
                  </>
                );
                if (!segmented) {
                  return (
                    <QueryLink
                      key={node.id}
                      href={nodeHref}
                      className={nodeClass}
                      aria-current={selected?.id === node.id ? "page" : undefined}
                      data-prereq-ids={node.prerequisites.map((item) => item.id).join(" ")}
                    >
                      <span className="hv2-fx" data-anchor={node.id} />
                      <span className="hv2-lb">{title}{priors}</span>
                    </QueryLink>
                  );
                }
                return (
                  <div
                    key={node.id}
                    className={nodeClass}
                    data-prereq-ids={node.prerequisites.map((item) => item.id).join(" ")}
                  >
                    <QueryLink href={nodeHref} className="hv2-fx" tabIndex={-1} aria-hidden="true" data-anchor={node.id} />
                    <span className="hv2-lb">
                      <QueryLink href={nodeHref} aria-current={selected?.id === node.id ? "page" : undefined}>{title}</QueryLink>
                      {priors}
                    </span>
                  </div>
                );
              })}
            </div>
            {open && selected ? (
              <div className="hv2-inline" data-anchor="detail">
                <NodeDetail node={selected} model={model} homeHref={homeHref} />
              </div>
            ) : null}
          </div>
        );
      })}
      <WireLayer prefix={`stage-${diagram.id}`} paths={routed.paths} joints={routed.joints} />
      {diagram.nodes.length === 0 ? (
        <div className="hv2-msg" role="status">
          <h3>{disciplineTitle}正在準備中</h3>
          <p>知識點寫好、檢查過，就會出現在這張圖上。</p>
          {readyHref ? (
            <QueryLink className="hv2-btn hv2-btn-pri" href={readyHref}>先看 {readyTitle}</QueryLink>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

function CrossCard({ cross }: { cross: TaskCross }) {
  const body = (
    <>
      <span className="hv2-chip"><Glyph name={cross.glyph} size={13} color="#57544e" /> {cross.label}</span>
      {cross.title ? <b>{cross.title}</b> : null}
    </>
  );
  if (cross.href) {
    return <QueryLink className="hv2-xcard" href={cross.href} data-anchor={cross.key}>{body}</QueryLink>;
  }
  return <div className="hv2-xcard" data-anchor={cross.key}>{body}</div>;
}

function TaskDiagram({ task }: { task: HomeTask }) {
  const { root, boxes } = useBoxes(task.id);
  const spine: string[] = [];
  const dashes: string[] = [];
  const dots: { x: number; y: number }[] = [];
  for (let index = 0; index < task.steps.length - 1; index += 1) {
    const from = boxes[task.steps[index].id];
    const to = boxes[task.steps[index + 1].id];
    if (!from || !to) continue;
    spine.push(`M ${from.x} ${from.y + 22} V ${to.y - 22}`);
  }
  for (const step of task.steps) {
    const origin = boxes[step.id];
    if (!origin) continue;
    for (const cross of step.crosses) {
      const card = boxes[cross.key];
      if (!card) continue;
      const sideBySide = Math.abs(card.y - origin.y) < 36;
      const towardLeft = card.x < origin.x;
      if (sideBySide && towardLeft) {
        const start = origin.x - 22;
        const end = card.right + 6;
        if (start > end + 10) {
          dashes.push(`M ${start} ${origin.y} H ${end}`);
          dots.push({ x: start, y: origin.y });
        }
      } else if (sideBySide) {
        const label = boxes[`label-${step.id}`];
        const start = label ? label.right + 8 : origin.x + 22;
        const end = card.left - 8;
        if (end > start + 10) {
          dashes.push(`M ${start} ${origin.y} H ${end}`);
          const dotX = label ? Math.round((origin.x + 20 + label.left) / 2) : origin.x + 22;
          dots.push({ x: dotX, y: origin.y });
        }
      } else {
        const end = towardLeft ? card.right + 4 : card.left - 4;
        dashes.push(`M ${origin.x} ${card.y} H ${end}`);
        dots.push({ x: origin.x, y: card.y });
      }
    }
  }

  return (
    <div className="hv2-diagram" ref={root}>
      {task.steps.map((step) => {
        const why = step.crosses.filter((cross) => cross.side === "why");
        const related = step.crosses.filter((cross) => cross.side === "related");
        return (
          <div className="hv2-tband" key={step.id}>
            <div className="hv2-zl">{step.stageName}<small>{step.grades}</small></div>
            <div className="hv2-step">
              <span className="hv2-sp" data-anchor={step.id}>{step.index}</span>
              <span className="hv2-lb" data-anchor={`label-${step.id}`}>
                <b>{step.title}</b>
                <span><Glyph name={step.glyph} size={12} color="#57544e" /> {step.disciplineTitle}<span className="hv2-only-narrow"> · {step.stageName}</span></span>
              </span>
            </div>
            {why.length > 0 ? <div className="hv2-xcol why">{why.map((cross) => <CrossCard key={cross.key} cross={cross} />)}</div> : <div className="hv2-xcol why" />}
            {related.length > 0 ? <div className="hv2-xcol related">{related.map((cross) => <CrossCard key={cross.key} cross={cross} />)}</div> : <div className="hv2-xcol related" />}
          </div>
        );
      })}
      <svg className="hv2-wires" aria-hidden="true">
        <defs>
          <marker id="task-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M1 1 L9 5 L1 9" fill="none" stroke="#3a3834" strokeWidth="2" />
          </marker>
        </defs>
        {spine.map((d) => <path key={d} d={d} fill="none" stroke="#e4571e" strokeWidth="6" strokeLinecap="round" />)}
        {dashes.map((d) => <path key={d} d={d} fill="none" stroke="#3a3834" strokeWidth="2.5" strokeDasharray="7 6" markerEnd="url(#task-arr)" />)}
        {dots.map((dot) => <circle key={`${dot.x}-${dot.y}`} cx={dot.x} cy={dot.y} r="5" fill="#e4571e" />)}
      </svg>
    </div>
  );
}

/** 舊首頁的投影片教材連到會員區 /components。搬家後（三分天下首頁）改連公開的 /materials。 */
function SlidesLink() {
  const base = useContext(BaseContext);
  return <Link className="hv2-navlink" href={base === "/" ? "/components" : "/materials"}>投影片教材</Link>;
}

function Shell({ current, children }: { current: "map" | "task"; children: React.ReactNode }) {
  return (
    <div className="hv2">
      <a className="skip" href="#main">跳到主要內容</a>
      <header className="hv2-wrap hv2-top">
        <Link className="hv2-logo" href="/"><Logo />Mido Learning</Link>
        <nav className="hv2-nav" aria-label="主要">
          <QueryLink className="hv2-navlink" href="/" aria-current={current === "map" ? "page" : undefined}>學門總圖</QueryLink>
          <QueryLink className="hv2-navlink" href="/?view=task" aria-current={current === "task" ? "page" : undefined}>目前任務</QueryLink>
          <SlidesLink />
          <Link className="hv2-login" href="/login">登入</Link>
        </nav>
      </header>
      <main id="main">{children}</main>
      <footer className="hv2-wrap hv2-foot">
        <FooterLine />
        <div className="hv2-ft">
          <span>Mido Learning · 親子一起看的知識圖</span>
          <span>國小到高中依 108 課綱分段</span>
        </div>
        <div className="hv2-more">
          <b>其他看法</b>
          <Link href="/kp/map?view=system">分層分段總圖</Link>
          <Link href="/kp/map">知識地圖</Link>
          <Link href="/kp/map?view=list">清單</Link>
        </div>
      </footer>
    </div>
  );
}

function languageIntro(branch: HomeBranch | undefined): string {
  if (branch?.language === "ja") return "外語分成英文、日文。日文有假名與讀寫、會話與敬語兩條線，一次看一條。";
  if (branch?.language === "en") return "外語分成英文、日文。英文有聽說、讀寫、檢定與方法三條線，一次看一條。";
  return "國文分成六條線，一次看一條。最上面是國小，越往下越進階。";
}

function LanguageControls({ branches, branch }: { branches: HomeBranch[]; branch: HomeBranch | undefined }) {
  const group = branch?.group === "fl" ? "fl" : "zh";
  const language = branch?.language === "ja" ? "ja" : "en";
  const lines = branches.filter((item) => item.group === group && (group === "zh" || item.language === language));
  const choice = (href: string, label: string, pressed: boolean, testId?: string) => (
    <QueryLink href={href} className="yw-choice" aria-pressed={pressed} aria-current={pressed ? "page" : undefined} data-testid={testId}>
      {label}
    </QueryLink>
  );
  return (
    <>
      <div className="yw-scope" data-testid="language-rows">
        <div className="yw-main" role="group" aria-label="國文或外語" data-testid="language-group">
          {choice("/?d=language&b=basic", "國文", group === "zh")}
          {choice("/?d=language&b=en-talk", "外語", group === "fl")}
        </div>
        {group === "fl" ? (
          <div className="yw-sub" role="group" aria-label="英文或日文" data-testid="language-sub">
            {choice("/?d=language&b=en-talk", "英文", language === "en")}
            {choice("/?d=language&b=ja-read", "日文", language === "ja")}
          </div>
        ) : null}
      </div>
      <div className={`yw-lines cols-${group === "zh" ? 6 : language === "en" ? 3 : 2}`} role="group" aria-label="選擇線" data-testid="branch-switch">
        {lines.map((item) => (
          <QueryLink
            key={item.id}
            href={`/?d=language&b=${item.id}`}
            className="yw-bt"
            aria-pressed={item.id === branch?.id}
            aria-current={item.id === branch?.id ? "page" : undefined}
          >
            <b><span className="yw-desk">{item.title}</span><span className="yw-mob">{item.short}</span></b>
            <small>{item.blurb}</small>
          </QueryLink>
        ))}
      </div>
    </>
  );
}

function MilestoneCard() {
  return (
    <div className="hv2-card yw-mile" data-testid="milestone-card">
      <h3>英文的里程碑</h3>
      <ul>
        <li><b>國小</b>英語初階的準備　CEFR A1</li>
        <li><b>國中</b>全民英檢初級　CEFR A2</li>
        <li><b>高中</b>全民英檢中級　CEFR B1</li>
        <li><b>大學</b>多益、托福　CEFR B2–C1</li>
      </ul>
      <p>{EN_NOTE}</p>
    </div>
  );
}

function MapScreen({ model, state }: { model: HomeModel; state: HomeState }) {
  const discipline = model.disciplines.find((item) => item.id === state.disciplineId) ?? model.disciplines[0];
  const diagram = model.diagrams.find((item) => item.id === discipline?.id && item.branchId === state.branchId) ?? model.diagrams[0];
  const selected = diagram?.nodes.find((node) => node.id === state.nodeId) ?? null;
  const ready = model.disciplines.find((item) => item.ready);
  const homeHref = state.branchId ? `/?d=${discipline?.id ?? ""}&b=${state.branchId}` : `/?d=${discipline?.id ?? ""}`;
  const disciplineBranches = model.branches.filter((item) => item.disciplineId === discipline?.id);
  const branch = disciplineBranches.find((item) => item.id === state.branchId);
  const soft = discipline?.id === "soft-skills";
  const language = discipline?.id === "language";
  const task = soft || language ? branch?.task ?? null : model.task;
  const segmented = soft || language;
  const wideSwitch = model.disciplines.length > 4;
  const intro = language
    ? languageIntro(branch)
    : soft
      ? "分成三條線，一次看一條。最上面是國小，越往下越進階。"
      : diagram && diagram.nodes.length > 0
        ? "最上面是國小，越往下越進階。點一個圓點看它在學什麼。"
        : "這個學門的知識點還在整理。";
  const note = language && branch?.language === "en" ? EN_NOTE : language && branch?.language === "ja" ? JA_NOTE : "";
  const tip = language ? (branch?.language === "ja" ? JA_TIP : branch?.language === "en" ? EN_TIP : ZH_TIP) : soft ? SOFT_TIP : PARENT_TIP;

  return (
    <Shell current="map">
      <section className="hv2-wrap hv2-hero">
        <div>
          <h1>先選學門，再從上往下看</h1>
          <p>圓點是知識點，線是先學、後學。</p>
        </div>
        <HeroDeco />
      </section>
      <div className="hv2-wrap">
        <div className={wideSwitch ? "hv2-seg ss-seg6" : "hv2-seg"} role="group" aria-label="選擇學門" data-testid="discipline-switch">
          {model.disciplines.map((item) => {
            const body = (
              <>
                <Glyph name={item.glyph} size={20} color={item.id === discipline?.id ? "#e4571e" : "#1d1c1a"} />
                <span className="hv2-full">{item.title}</span>
                <span className="hv2-short">{item.shortTitle}</span>
                {item.ready ? null : <small>準備中</small>}
              </>
            );
            if (item.id === "language" && !item.ready) {
              return (
                <span key={item.id} className="hv2-sg" aria-disabled="true" aria-label={`${item.title}，準備中`}>
                  {body}
                </span>
              );
            }
            return (
              <QueryLink
                key={item.id}
                href={item.id === "language" ? "/?d=language&b=basic" : `/?d=${item.id}`}
                className="hv2-sg"
                aria-pressed={item.id === discipline?.id}
                aria-current={item.id === discipline?.id ? "page" : undefined}
                aria-label={item.ready ? item.title : `${item.title}，準備中`}
              >
                {body}
              </QueryLink>
            );
          })}
        </div>
        <div className="hv2-cols">
          <section className="hv2-panel" aria-labelledby="stage-map-title">
            <div className="hv2-ph">
              <div>
                <h2 id="stage-map-title">{discipline ? <Glyph name={discipline.glyph} size={20} color="#e4571e" /> : null} {discipline?.title}的學段總圖</h2>
                <p>{intro}</p>
              </div>
              {diagram && diagram.edges.some((edge) => edge.kind === "pre") ? (
                <div className="hv2-leg" aria-label="圖例">
                  <span>
                    <svg width="16" height="22" aria-hidden="true">
                      <path d="M8 1 V13" stroke="#3a3834" strokeWidth="2.5" fill="none" />
                      <path d="M3 11 L8 17 L13 11" stroke="#3a3834" strokeWidth="2" fill="none" />
                    </svg>
                    先學
                  </span>
                </div>
              ) : null}
            </div>
            {language ? <LanguageControls branches={disciplineBranches} branch={branch} /> : null}
            {note ? <p className="yw-note" role="note" data-testid="mapping-note">{note}</p> : null}
            {soft && disciplineBranches.length > 0 ? (
              <div className="ss-btog" role="group" aria-label="選擇線" data-testid="branch-switch">
                {disciplineBranches.map((item) => {
                  const body = (
                    <>
                      <b>{item.title}</b>
                      <small>{item.ready ? item.blurb : "準備中"}</small>
                    </>
                  );
                  if (!item.ready) {
                    return (
                      <span
                        key={item.id}
                        className="ss-bt"
                        aria-disabled="true"
                        aria-pressed={item.id === state.branchId}
                        aria-label={`${item.title}，準備中`}
                      >
                        {body}
                      </span>
                    );
                  }
                  return (
                    <QueryLink
                      key={item.id}
                      href={`/?d=soft-skills&b=${item.id}`}
                      className="ss-bt"
                      aria-pressed={item.id === state.branchId}
                      aria-current={item.id === state.branchId ? "page" : undefined}
                    >
                      {body}
                    </QueryLink>
                  );
                })}
              </div>
            ) : null}
            <div data-testid="home-diagram">
              {diagram && discipline ? (
                <StageDiagram
                  model={model}
                  diagram={diagram}
                  selected={selected}
                  disciplineTitle={segmented && branch && !branch.ready ? branch.title : discipline.title}
                  readyTitle={ready?.title ?? ""}
                  readyHref={ready ? `/?d=${ready.id}` : ""}
                  segmented={segmented}
                />
              ) : null}
            </div>
          </section>
          <aside className="hv2-side">
            {selected ? (
              <div className="hv2-card hv2-side-det">
                <NodeDetail node={selected} model={model} homeHref={homeHref} />
              </div>
            ) : null}
            {task ? (
              <div className={selected ? "hv2-task-mobile" : undefined}>
                <TaskCard task={task} />
              </div>
            ) : null}
            {language && branch?.id === "en-bench" && !selected ? <MilestoneCard /> : null}
            {selected ? null : (
              <div className="hv2-tip"><b>給家長</b>{tip}</div>
            )}
          </aside>
        </div>
      </div>
    </Shell>
  );
}

function TaskScreen({ model }: { model: HomeModel }) {
  const task = model.task;
  const back = `/?d=${task?.disciplineId ?? model.defaultDisciplineId}`;
  return (
    <Shell current="task">
      <section className="hv2-wrap hv2-thead">
        <div>
          <QueryLink className="hv2-back" href={back}>← 回到學門總圖</QueryLink>
          <h1>目前任務：{task?.title ?? "還沒有發布的路線"}</h1>
          <p>{task?.intro ?? "發布一條路線之後，步驟會排在這裡。"}</p>
        </div>
        {task?.steps.some((step) => step.crosses.some((cross) => cross.href == null)) ? (
          <span className="hv2-note">虛線框的知識點還在準備中。</span>
        ) : null}
      </section>
      {task ? (
        <div className="hv2-wrap" data-testid="task-view">
          <section className="hv2-panel">
            <div className="hv2-hleg">
              <span><Glyph name={task.steps[0]?.glyph ?? "square"} size={15} color="#57544e" /> {task.steps[0]?.disciplineTitle}</span>
              {task.uses.map((item) => (
                <span key={item.mention}><Glyph name={item.glyph} size={15} color="#57544e" /> {model.disciplines.find((discipline) => discipline.mention === item.mention)?.title ?? item.mention}</span>
              ))}
              <span><svg width="30" height="10" aria-hidden="true"><path d="M1 5 H29" stroke="#e4571e" strokeWidth="6" strokeLinecap="round" /></svg>任務步驟</span>
              <span><svg width="30" height="10" aria-hidden="true"><path d="M1 5 H29" stroke="#3a3834" strokeWidth="2.5" strokeDasharray="6 5" /></svg>跨學門</span>
            </div>
            <TaskDiagram task={task} />
            <div className="hv2-go">
              <Link className="hv2-btn hv2-btn-pri" href={task.startHref}>從第 1 步開始</Link>
              <span>{task.startCaption}</span>
            </div>
          </section>
        </div>
      ) : null}
    </Shell>
  );
}

export function KnowledgeHome({ model, state, base = "/" }: { model: HomeModel; state: HomeState; base?: string }) {
  const [live, setLive] = useState(state);
  useEffect(() => {
    setLive(state);
  }, [state]);
  useEffect(() => {
    recordPageView();
  }, []);
  const go = useCallback((href: string) => {
    const url = new URL(href, window.location.origin);
    const next = readHomeState(model, { get: (name) => url.searchParams.get(name) });
    const search = url.searchParams.toString();
    window.history.pushState(null, "", search ? `${url.pathname}?${search}` : url.pathname);
    setLive(next);
  }, [model]);
  useEffect(() => {
    const onPop = () => {
      const params = new URLSearchParams(window.location.search);
      setLive(readHomeState(model, { get: (name) => params.get(name) }));
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [model]);
  return (
    <BaseContext.Provider value={base}>
      <GoContext.Provider value={go}>
        {live.task ? <TaskScreen model={model} /> : <MapScreen model={model} state={live} />}
      </GoContext.Provider>
    </BaseContext.Provider>
  );
}

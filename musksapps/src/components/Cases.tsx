import { useState } from 'react';
import { caseButtons, caseSource, cases, casesSection, generalSources, type CaseItem } from '../content';
import { CaseMockView } from './CaseMocks';
import { ChatLink } from './ChatLink';
import { ArrowRight, ArrowUpRight, Plus } from './Icons';
import { Reveal } from './Reveal';
import { SectionHeader } from './SectionHeader';

const totalCases = cases.length.toString().padStart(2, '0');

function CaseTop({ item }: { item: CaseItem }) {
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <span className="font-display text-[0.74rem] font-semibold tracking-[0.02em] text-sky">
          {item.number}
          <span className="text-milk/50"> / {totalCases}</span>
        </span>
        <span className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 font-mono text-[0.56rem] font-medium uppercase leading-none tracking-[0.14em] text-milk/50 sm:text-[0.6rem]">
          {item.category}
        </span>
      </div>

      <h3 className="mt-5 font-display text-[clamp(1.85rem,2.9vw,2.75rem)] font-bold leading-[1.04] tracking-[-0.045em] text-milk">
        {item.title}
      </h3>

      <p className="mt-3.5 text-[1rem] font-bold leading-[1.5] tracking-[-0.01em] text-milk/90 sm:text-[1.06rem]">
        {item.summary}
      </p>
      <p className="mt-2.5 max-w-[620px] text-[0.93rem] leading-[1.72] text-milk/60">{item.description}</p>
    </>
  );
}

interface CaseBottomProps {
  item: CaseItem;
  isOpen: boolean;
  onToggle: () => void;
  /** Убрать верхний отступ у тегов в showcase-раскладке */
  flushTop?: boolean;
}

function CaseBottom({ item, isOpen, onToggle, flushTop = false }: CaseBottomProps) {
  const panelId = `case-details-${item.id}`;

  return (
    <>
      <ul
        className={`flex flex-wrap gap-2 ${flushTop ? '' : 'mt-5'}`}
        aria-label={`Технологии проекта ${item.title}`}
      >
        {item.tags.map((tag) => (
          <li
            key={tag}
            className="rounded-full border border-white/10 bg-white/[0.035] px-3 py-1.5 font-mono text-[0.6rem] font-medium uppercase tracking-[0.12em] text-milk/65"
          >
            {tag}
          </li>
        ))}
      </ul>

      <div className="mt-6 rounded-[18px] border border-sky/15 bg-sky/[0.055] p-4">
        <p className="font-mono text-[0.6rem] font-semibold uppercase tracking-[0.16em] text-sky/80">
          {caseButtons.resultLabel}
        </p>
        <p className="mt-2 text-[0.92rem] font-semibold leading-[1.58] text-milk/90">{item.result}</p>
      </div>

      {/* Раскрывающийся разбор проекта */}
      <div
        id={panelId}
        className={`grid transition-[grid-template-rows,opacity] duration-500 ease-smooth ${
          isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
        }`}
        aria-hidden={!isOpen}
      >
        <div className="overflow-hidden">
          <dl className="mt-5 space-y-4 border-t border-white/10 pt-5">
            <div>
              <dt className="font-mono text-[0.6rem] font-semibold uppercase tracking-[0.16em] text-sky/75">
                {caseButtons.taskLabel}
              </dt>
              <dd className="mt-1.5 text-[0.88rem] leading-[1.65] text-milk/70">{item.details.task}</dd>
            </div>
            <div>
              <dt className="font-mono text-[0.6rem] font-semibold uppercase tracking-[0.16em] text-sky/75">
                {caseButtons.solutionLabel}
              </dt>
              <dd className="mt-1.5 text-[0.88rem] leading-[1.65] text-milk/70">{item.details.solution}</dd>
            </div>
            <div>
              <dt className="font-mono text-[0.6rem] font-semibold uppercase tracking-[0.16em] text-sky/75">
                {caseButtons.stackLabel}
              </dt>
              <dd className="mt-1.5 font-mono text-[0.72rem] leading-[1.7] tracking-[0.02em] text-milk/65">
                {item.details.stack}
              </dd>
            </div>
          </dl>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <ChatLink
          source={caseSource(item)}
          className="btn-primary btn-sky group/chat !min-h-[46px] !px-5 !text-[0.85rem]"
        >
          Обсудить проект
          <ArrowRight className="text-[1.05em] transition-transform duration-300 ease-smooth group-hover/chat:translate-x-1" />
        </ChatLink>
        {item.externalUrl ? (
          <a
            href={item.externalUrl}
            target="_blank"
            rel="noreferrer"
            className="btn-secondary-dark group/ext !min-h-[46px] !border-sky/35 !px-5 !text-[0.85rem] !text-sky hover:!bg-sky/10"
          >
            {item.externalLabel ?? 'Открыть сайт'}
            <ArrowUpRight className="text-[1.05em] transition-transform duration-300 ease-smooth group-hover/ext:-translate-y-0.5 group-hover/ext:translate-x-0.5" />
          </a>
        ) : null}
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={isOpen}
          aria-controls={panelId}
          className="btn-secondary-dark group/more !min-h-[46px] !px-5 !text-[0.85rem]"
        >
          {isOpen ? caseButtons.less : caseButtons.more}
          <Plus
            className={`text-[1.05em] transition-transform duration-300 ease-smooth ${isOpen ? 'rotate-45' : ''}`}
          />
        </button>
        <span className="font-mono text-[0.6rem] uppercase tracking-[0.14em] text-milk/55">
          {item.number} / {totalCases}
        </span>
      </div>
    </>
  );
}

function MockVisual({ item, reversed }: { item: CaseItem; reversed: boolean }) {
  return (
    <div
      className={`relative flex min-h-[400px] items-stretch overflow-hidden rounded-[22px] border border-white/[0.07] bg-[#090A0D] p-2.5 sm:min-h-[440px] sm:p-4 lg:min-h-[478px] ${
        reversed ? 'lg:order-2' : ''
      }`}
    >
      <div
        className={`pointer-events-none absolute inset-0 ${
          item.mock === 'coffee'
            ? 'bg-[radial-gradient(circle_at_20%_20%,rgba(255,179,92,0.3),transparent_60%)]'
            : item.mock === 'fitness'
              ? 'bg-[radial-gradient(circle_at_80%_20%,rgba(46,155,214,0.2),transparent_58%)]'
              : 'bg-[radial-gradient(circle_at_80%_10%,rgba(255,90,90,0.12),transparent_55%)]'
        }`}
        aria-hidden="true"
      />
      <div className="relative z-10 flex w-full flex-1 transition-transform duration-500 ease-smooth group-hover:-translate-y-1 group-hover:scale-[1.008]">
        <CaseMockView type={item.mock} />
      </div>
    </div>
  );
}

export function Cases() {
  const [openId, setOpenId] = useState<string | null>(null);

  const toggleCase = (id: string) => {
    setOpenId((current) => (current === id ? null : id));
  };

  return (
    <section id="cases" className="palette-ink relative isolate overflow-hidden bg-ink py-20 text-milk sm:py-24 lg:py-32">
      <div className="pointer-events-none absolute inset-0 bg-grid-dark opacity-50" aria-hidden="true" />
      <div
        className="pointer-events-none absolute -left-48 top-32 h-[560px] w-[560px] rounded-full bg-[radial-gradient(circle,rgba(46,155,214,0.22),rgba(46,155,214,0)_66%)]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -right-40 bottom-10 h-[520px] w-[520px] rounded-full bg-[radial-gradient(circle,rgba(255,179,92,0.10),rgba(255,179,92,0)_66%)]"
        aria-hidden="true"
      />
      <div className="grain pointer-events-none absolute inset-0" aria-hidden="true" />

      <div className="wrap relative z-10">
        <SectionHeader
          theme="dark"
          kicker={casesSection.kicker}
          title={casesSection.title}
          description={casesSection.description}
        />

        <div className="mt-11 space-y-7 sm:mt-14 sm:space-y-8 lg:space-y-10">
          {cases.map((item, index) => {
            const reversed = index % 2 === 1;
            const isOpen = openId === item.id;
            const image = item.image;
            const isShowcase = Boolean(image?.showcase);

            return (
              <Reveal key={item.id} delay={60}>
                <article className="case-card group relative overflow-hidden rounded-[28px] border border-white/10 bg-ink-soft p-3 shadow-[0_36px_90px_-50px_rgba(0,0,0,0.9)] transition-[transform,border-color,box-shadow] duration-500 ease-smooth hover:-translate-y-1.5 hover:border-sky/25 hover:shadow-[0_48px_110px_-52px_rgba(46,155,214,0.55)] sm:p-4 lg:p-5">
                  <div
                    className="pointer-events-none absolute inset-x-0 top-0 h-px bg-[linear-gradient(90deg,transparent,rgba(155,216,255,0.35),transparent)] opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                    aria-hidden="true"
                  />

                  {isShowcase && image ? (
                    <>
                      {/* Крупный реальный скриншот проекта */}
                      <div className="relative overflow-hidden rounded-[22px] border border-white/[0.07] bg-[#08090C] shadow-[0_36px_80px_-44px_rgba(0,0,0,0.95)]">
                        <img
                          src={image.src}
                          width={image.width}
                          height={image.height}
                          alt={image.alt}
                          decoding="async"
                          className="block h-auto w-full transition-transform duration-700 ease-smooth group-hover:scale-[1.012]"
                        />
                        <div
                          className="pointer-events-none absolute inset-0 rounded-[22px] ring-1 ring-inset ring-white/[0.07]"
                          aria-hidden="true"
                        />
                      </div>

                      <div className="mt-5 grid gap-7 px-1.5 pb-2 pt-1 sm:mt-6 sm:px-2.5 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-12 lg:px-4 lg:pb-4 lg:pt-2">
                        <div>
                          <CaseTop item={item} />
                        </div>
                        <div className="flex flex-col">
                          <CaseBottom item={item} isOpen={isOpen} onToggle={() => toggleCase(item.id)} flushTop />
                        </div>
                      </div>
                    </>
                  ) : (
                    <div
                      className={`grid gap-4 lg:items-stretch lg:gap-5 ${
                        reversed
                          ? 'lg:grid-cols-[minmax(0,0.82fr)_minmax(0,1.18fr)]'
                          : 'lg:grid-cols-[minmax(0,1.18fr)_minmax(0,0.82fr)]'
                      }`}
                    >
                      {image ? (
                        <div
                          className={`relative aspect-[1308/950] overflow-hidden rounded-[22px] border border-white/[0.07] lg:aspect-auto lg:min-h-[478px] ${
                            image.placeholder ? 'bg-[#0D1118]' : 'bg-[#090A0D]'
                          } ${reversed ? 'lg:order-2' : ''}`}
                        >
                          <img
                            src={image.src}
                            width={image.width}
                            height={image.height}
                            alt={image.alt}
                            decoding="async"
                            className={`absolute inset-0 h-full w-full transition-transform duration-700 ease-smooth group-hover:scale-[1.015] ${
                              image.placeholder ? 'object-contain' : 'object-cover'
                            }`}
                          />
                          {image.placeholder ? (
                            <div className="pointer-events-none absolute inset-0 z-10 flex items-start justify-center bg-[linear-gradient(180deg,rgba(8,9,12,0.6),rgba(8,9,12,0)_34%)] p-3 sm:p-4">
                              <span className="inline-flex items-center gap-2 rounded-full border border-musk/40 bg-ink/85 px-3.5 py-2 text-center font-mono text-[0.56rem] font-semibold uppercase leading-none tracking-[0.12em] text-musk shadow-[0_10px_25px_-12px_rgba(0,0,0,0.85)] backdrop-blur sm:text-[0.6rem]">
                                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-musk" aria-hidden="true" />
                                {caseButtons.placeholder}
                                <span className="hidden sm:inline"> · {caseButtons.placeholderNote}</span>
                              </span>
                            </div>
                          ) : null}
                        </div>
                      ) : (
                        <MockVisual item={item} reversed={reversed} />
                      )}

                      <div
                        className={`flex flex-col rounded-[22px] px-2 py-3 sm:px-4 sm:py-5 lg:px-5 lg:py-6 xl:px-7 ${
                          reversed ? 'lg:order-1' : ''
                        }`}
                      >
                        <CaseTop item={item} />
                        <CaseBottom item={item} isOpen={isOpen} onToggle={() => toggleCase(item.id)} />
                      </div>
                    </div>
                  )}
                </article>
              </Reveal>
            );
          })}
        </div>

        <Reveal delay={80}>
          <p className="mt-10 text-center text-[0.92rem] text-milk/60 sm:mt-12">
            Хотите такой же продуманный интерфейс?{' '}
            <ChatLink
              source={generalSources.cases}
              className="font-bold text-sky underline decoration-sky/35 decoration-2 underline-offset-4 transition-colors hover:text-sky-light hover:decoration-sky"
            >
              Обсудим ваш проект
            </ChatLink>
          </p>
        </Reveal>
      </div>
    </section>
  );
}

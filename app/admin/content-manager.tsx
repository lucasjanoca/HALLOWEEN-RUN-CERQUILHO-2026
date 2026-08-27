'use client';

import { useMemo, useState } from 'react';
import type { ContentKind, ManagedContentItem } from '../lib/content';

const KIND_COPY: Record<ContentKind, { label: string; singular: string; help: string }> = {
  banner: { label: 'Banners', singular: 'banner', help: 'Slides horizontais exibidos por 10 segundos na área de destaques.' },
  photo: { label: 'Galeria', singular: 'foto', help: 'Fotos da experiência abertas em tela cheia na galeria pública.' },
  sponsor: { label: 'Patrocínios', singular: 'patrocinador', help: 'Logos pequenos exibidos na faixa oficial de parceiros.' },
};

type Props = { initialItems: ManagedContentItem[] };

function draft(kind: ContentKind, position: number): ManagedContentItem {
  return {
    id: `draft-${crypto.randomUUID()}`,
    kind,
    slug: '',
    title: '',
    eyebrow: kind === 'sponsor' ? 'PATROCINADOR' : '',
    description: '',
    imageUrl: '',
    linkUrl: '',
    ctaLabel: kind === 'banner' ? 'SAIBA MAIS' : '',
    altText: '',
    position,
    isActive: true,
  };
}

export default function ContentManager({ initialItems }: Props) {
  const [items, setItems] = useState(initialItems);
  const [tab, setTab] = useState<ContentKind>('banner');
  const [status, setStatus] = useState<Record<string, string>>({});
  const visibleItems = useMemo(() => items.filter((item) => item.kind === tab).sort((a, b) => a.position - b.position), [items, tab]);

  function update(id: string, field: keyof ManagedContentItem, value: string | number | boolean) {
    setItems((current) => current.map((item) => item.id === id ? { ...item, [field]: value } : item));
  }

  async function persist(item: ManagedContentItem) {
    const isDraft = item.id.startsWith('draft-');
    setStatus((current) => ({ ...current, [item.id]: 'Salvando…' }));
    const response = await fetch('/api/admin/content', {
      method: isDraft ? 'POST' : 'PUT',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(item),
    });
    const data = await response.json() as { ok: boolean; item?: ManagedContentItem; error?: string };
    if (!response.ok || !data.ok || !data.item) {
      setStatus((current) => ({ ...current, [item.id]: data.error || 'Erro ao salvar' }));
      return null;
    }
    const saved = { ...item, ...data.item };
    setItems((current) => current.map((entry) => entry.id === item.id ? saved : entry));
    setStatus((current) => {
      const next = { ...current };
      delete next[item.id];
      next[saved.id] = 'Publicado';
      return next;
    });
    window.setTimeout(() => setStatus((current) => ({ ...current, [saved.id]: '' })), 2200);
    return saved;
  }

  async function remove(item: ManagedContentItem) {
    if (item.id.startsWith('draft-')) {
      setItems((current) => current.filter((entry) => entry.id !== item.id));
      return;
    }
    if (!window.confirm(`Remover “${item.title}” do site?`)) return;
    setStatus((current) => ({ ...current, [item.id]: 'Removendo…' }));
    const response = await fetch(`/api/admin/content?id=${encodeURIComponent(item.id)}`, { method: 'DELETE' });
    if (response.ok) setItems((current) => current.filter((entry) => entry.id !== item.id));
    else setStatus((current) => ({ ...current, [item.id]: 'Erro ao remover' }));
  }

  async function move(item: ManagedContentItem, direction: -1 | 1) {
    const ordered = visibleItems;
    const index = ordered.findIndex((entry) => entry.id === item.id);
    const neighbor = ordered[index + direction];
    if (!neighbor || item.id.startsWith('draft-') || neighbor.id.startsWith('draft-')) return;
    const first = { ...item, position: neighbor.position };
    const second = { ...neighbor, position: item.position };
    setItems((current) => current.map((entry) => entry.id === first.id ? first : entry.id === second.id ? second : entry));
    await Promise.all([persist(first), persist(second)]);
  }

  function addItem() {
    const position = visibleItems.reduce((maximum, item) => Math.max(maximum, item.position), -1) + 1;
    const item = draft(tab, position);
    setItems((current) => [...current, item]);
  }

  return (
    <section className="content-studio" id="conteudo">
      <div className="content-studio-head">
        <div><small>CMS DO EVENTO</small><h2>Conteúdo publicado</h2><p>Edite, ordene, oculte ou crie peças. As alterações salvas entram no site público.</p></div>
        <a href="/" target="_blank" rel="noreferrer">Abrir site ↗</a>
      </div>
      <div className="content-tabs" role="tablist" aria-label="Tipo de conteúdo">
        {(Object.keys(KIND_COPY) as ContentKind[]).map((kind) => (
          <button type="button" role="tab" aria-selected={tab === kind} className={tab === kind ? 'active' : ''} key={kind} onClick={() => setTab(kind)}>
            {KIND_COPY[kind].label}<b>{items.filter((item) => item.kind === kind).length}</b>
          </button>
        ))}
      </div>
      <div className="content-toolbar"><p>{KIND_COPY[tab].help}</p><button type="button" onClick={addItem}>+ Novo {KIND_COPY[tab].singular}</button></div>
      <div className="content-list">
        {visibleItems.map((item, index) => (
          <article className={`content-editor ${item.isActive ? '' : 'inactive'}`} key={item.id}>
            <div className="content-preview">
              {item.imageUrl ? <img src={item.imageUrl} alt="" /> : <span>SEM IMAGEM</span>}
              <b>{String(index + 1).padStart(2, '0')}</b>
            </div>
            <div className="content-fields">
              <div className="content-field-row">
                <label>Título / nome *<input value={item.title} onChange={(event) => update(item.id, 'title', event.target.value)} /></label>
                <label>Identificador<input value={item.slug} placeholder="gerado pelo título" onChange={(event) => update(item.id, 'slug', event.target.value)} /></label>
              </div>
              <div className="content-field-row">
                <label>Selo / legenda<input value={item.eyebrow ?? ''} onChange={(event) => update(item.id, 'eyebrow', event.target.value)} /></label>
                <label>Ordem<input type="number" min="0" max="999" value={item.position} onChange={(event) => update(item.id, 'position', Number(event.target.value))} /></label>
              </div>
              {item.kind !== 'sponsor' && <label>Descrição<textarea rows={2} value={item.description ?? ''} onChange={(event) => update(item.id, 'description', event.target.value)} /></label>}
              <label>Imagem *<input value={item.imageUrl} placeholder="/imagem.png ou https://…" onChange={(event) => update(item.id, 'imageUrl', event.target.value)} /></label>
              <label>Texto alternativo<input value={item.altText} placeholder="Descrição acessível da imagem" onChange={(event) => update(item.id, 'altText', event.target.value)} /></label>
              <div className="content-field-row">
                <label>Link ao clicar<input value={item.linkUrl ?? ''} placeholder="https://…" onChange={(event) => update(item.id, 'linkUrl', event.target.value)} /></label>
                {item.kind === 'banner' && <label>Texto do botão<input value={item.ctaLabel ?? ''} onChange={(event) => update(item.id, 'ctaLabel', event.target.value)} /></label>}
              </div>
            </div>
            <div className="content-editor-actions">
              <label className="visibility-toggle"><input type="checkbox" checked={item.isActive} onChange={(event) => update(item.id, 'isActive', event.target.checked)} /><span />{item.isActive ? 'Visível' : 'Oculto'}</label>
              <div><button type="button" disabled={index === 0} onClick={() => move(item, -1)} aria-label="Mover para cima">↑</button><button type="button" disabled={index === visibleItems.length - 1} onClick={() => move(item, 1)} aria-label="Mover para baixo">↓</button></div>
              <button className="save-content" type="button" onClick={() => persist(item)}>Salvar</button>
              <button className="delete-content" type="button" onClick={() => remove(item)}>Remover</button>
              <small className={status[item.id]?.includes('Erro') ? 'error' : ''}>{status[item.id]}</small>
            </div>
          </article>
        ))}
        {!visibleItems.length && <div className="content-empty">Nenhum item nesta área. Crie o primeiro acima.</div>}
      </div>
    </section>
  );
}

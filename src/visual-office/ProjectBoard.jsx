export function ProjectBoard({ board, language }) {
  return <aside className="project-board" data-zone={board.zone}>
    <p>{board.title[language]}</p>
    {board.sections.map((section) => <div key={section.label}>
      <strong>{section.label}</strong>
      <ul>{section.items.map((item) => <li key={item}>{item}</li>)}</ul>
    </div>)}
  </aside>
}

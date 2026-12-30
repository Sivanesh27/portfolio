// Resume in the same layout as the original PDF (centred name, contact line,
// ruled uppercase section headings, bold title rows with right-aligned dates).
// Pure component with no hooks, so the admin can also turn it into editable HTML.

const list = (a) => (Array.isArray(a) ? a.filter(Boolean) : [])
const host = (u) => String(u || '').replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')

const Link = ({ href, children }) => (href ? <a href={href}>{children}</a> : null)

function linksFor(p) {
  const out = []
  if (p.paper) out.push(<Link key="paper" href={p.paper}>Paper</Link>)
  if (p.github) out.push(<Link key="gh" href={p.github}>GitHub</Link>)
  if (p.demo) out.push(<Link key="demo" href={p.demo}>Live Demo</Link>)
  return out
}

export default function ResumeDocument({ data = {}, ats = false }) {
  const p = data.profile || {}
  const contact = [
    p.email && <a key="e" href={`mailto:${p.email}`}>{p.email}</a>,
    p.linkedin && <a key="l" href={p.linkedin}>LinkedIn</a>,
    p.github && <a key="g" href={p.github}>GitHub</a>,
    p.website && <a key="w" href={p.website}>Portfolio</a>,
  ].filter(Boolean)

  return (
    <div className="resume-doc">
      <h1>{p.name}</h1>
      <div className="contact">
        {contact.map((c, i) => <span key={i}>{i > 0 && ' | '}{c}</span>)}
      </div>
      {p.location && <div className="contact">{p.location}</div>}

      {p.about && (<><h2>Summary</h2><p>{p.about}</p></>)}

      {list(data.education).length > 0 && <h2>Education</h2>}
      {list(data.education).map((e, i) => (
        <div className="item" key={i}>
          <div className="row"><span>{e.institution}</span><span>{e.period}</span></div>
          <div className="row" style={{ fontWeight: 400 }}><span className="sub">{e.degree}{e.location ? `, ${e.location}` : ''}</span><span className="sub">{e.score}</span></div>
          {list(e.details).length > 0 && <ul>{list(e.details).map((d, j) => <li key={j}>{d}</li>)}</ul>}
        </div>
      ))}

      {list(data.experience).length > 0 && <h2>Experience</h2>}
      {list(data.experience).map((e, i) => (
        <div className="item" key={i}>
          <div className="row"><span>{e.company}</span><span>{e.period}</span></div>
          <div className="row" style={{ fontWeight: 400 }}><span className="sub">{e.role}</span><span className="sub">{e.location}</span></div>
          {list(e.points).length > 0 && <ul>{list(e.points).map((pt, j) => <li key={j}>{pt}</li>)}</ul>}
        </div>
      ))}

      {list(data.projects).length > 0 && <h2>Projects &amp; Research</h2>}
      {list(data.projects).map((x, i) => {
        const links = linksFor(x)
        return (
          <div className="item" key={i}>
            <div className="row">
              <span>
                {x.name}{x.subtitle ? ` – ${x.subtitle}` : ''}
                {links.map((l, j) => <span key={j} style={{ fontWeight: 400 }}>{' | '}{l}</span>)}
              </span>
              <span>{x.badge}</span>
            </div>
            <ul>
              {x.description && <li>{x.description}</li>}
              {list(x.highlights).length > 0 && <li>Key results: {list(x.highlights).join('; ')}.</li>}
            </ul>
          </div>
        )
      })}

      {list(data.skills).length > 0 && (
        <>
          <h2>Technical Skills</h2>
          {ats ? (
            list(data.skills).map((g, i) => <p key={i}><b>{g.title}:</b> {list(g.items).join(', ')}</p>)
          ) : (
            <table className="skills"><tbody>
              {list(data.skills).map((g, i) => (
                <tr key={i}><td><b>{g.title}</b></td><td>{list(g.items).join(', ')}</td></tr>
              ))}
            </tbody></table>
          )}
        </>
      )}

      {list(data.publications).length > 0 && (
        <>
          <h2>Publications &amp; Intellectual Property</h2>
          <ul>
            {list(data.publications).map((x, i) => (
              <li key={i}>
                <b>{x.title}</b> – {x.venue}{x.status && !/published/i.test(x.status) ? ` (${x.status})` : ''}
                {x.link && <><br /><a href={x.link}>{host(x.link)}</a></>}
              </li>
            ))}
          </ul>
        </>
      )}

      {(list(data.achievements).length > 0 || list(data.leadership).length > 0) && (
        <>
          <h2>Achievements &amp; Leadership</h2>
          <ul>
            {list(data.achievements).map((a, i) => <li key={`a${i}`}><b>{a.title}</b>{a.detail ? ` – ${a.detail}` : ''}</li>)}
            {list(data.leadership).map((l, i) => <li key={`l${i}`}><b>{l.role}</b>, {l.org}</li>)}
          </ul>
        </>
      )}

      {list(data.books).length > 0 && (
        <>
          <h2>Books &amp; Literary Works</h2>
          <ul>{list(data.books).map((b, i) => <li key={i}><b>{b.title}</b> – {b.detail}</li>)}</ul>
        </>
      )}

      {p.languages && (<><h2>Languages Known</h2><p>{p.languages}</p></>)}
    </div>
  )
}

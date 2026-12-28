import { useEffect, useRef, useState, type FormEvent, type MouseEvent } from "react"
import { Link, useLocation, useNavigate, useParams } from "react-router-dom"
import {
  createUniverse,
  getUniverseById,
  getUniverses,
  removeUniverseWithContents,
  updateUniverse,
  type UniverseRemovalAction,
} from "../api/universes"
import type { UniverseWithSeries } from "../types"
import deadArtwork from "../assets/dead.png"
import graveArtwork from "../assets/grave.png"
import "./UniverseWriter.css"

function errorMessage(error: unknown, fallback: string) {
  if (error instanceof Error) return error.message
  if (typeof error === "object" && error !== null && "message" in error && typeof error.message === "string") {
    return error.message
  }
  return fallback
}

function containedProjects(universe: UniverseWithSeries) {
  const projects = [
    ...(universe.projects ?? []),
    ...universe.series.flatMap(series => series.projects ?? []),
  ]
  return [...new Map(projects.map(project => [project.id, project])).values()]
}

function crossLinkedProjects(universe: UniverseWithSeries) {
  const seriesIds = new Set(universe.series.map(series => series.id))
  return containedProjects(universe).filter(project =>
    project.series_id !== null && seriesIds.has(project.series_id) &&
    project.universe_id !== null && project.universe_id !== universe.id,
  )
}

export default function UniverseWriter() {
  const { id } = useParams()
  return <UniverseWriterForm key={id ?? "new"} id={id} />
}

function UniverseWriterForm({ id }: { id: string | undefined }) {
  const navigate = useNavigate()
  const location = useLocation()
  const locationState: unknown = location.state
  const returnTo = typeof locationState === "object" && locationState !== null &&
    "returnTo" in locationState &&
    (locationState.returnTo === "/library" || locationState.returnTo === "/writing-desk")
    ? locationState.returnTo : "/"
  const dialogRef = useRef<HTMLDialogElement>(null)
  const dashboardNavigation = useRef<ReturnType<typeof setTimeout> | null>(null)
  const [name, setName] = useState("")
  const [savedName, setSavedName] = useState("")
  const [description, setDescription] = useState("")
  const [loading, setLoading] = useState(Boolean(id))
  const [loadError, setLoadError] = useState(false)
  const [notFound, setNotFound] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [deleteData, setDeleteData] = useState<UniverseWithSeries | null>(null)
  const [targets, setTargets] = useState<UniverseWithSeries[]>([])
  const [action, setAction] = useState<UniverseRemovalAction | "">("")
  const [includeCrossLinked, setIncludeCrossLinked] = useState<boolean | null>(null)
  const [targetId, setTargetId] = useState("")
  const [deleteError, setDeleteError] = useState<{ message: string; details: string } | null>(null)
  const [returningToDashboard, setReturningToDashboard] = useState(false)

  useEffect(() => () => {
    if (dashboardNavigation.current !== null) clearTimeout(dashboardNavigation.current)
  }, [])

  useEffect(() => {
    let active = true
    setError(null)
    setLoadError(false)
    setNotFound(false)
    setNotice(null)
    setName("")
    setSavedName("")
    setDescription("")
    if (!id) {
      setLoading(false)
      return () => { active = false }
    }

    setLoading(true)
    getUniverseById(id)
      .then(universe => {
        if (!active) return
        if (!universe) {
          setNotFound(true)
          return
        }
        setName(universe.name)
        setSavedName(universe.name)
        setDescription(universe.description ?? "")
      })
      .catch(error => {
        if (active) {
          setLoadError(true)
          setError(errorMessage(error, "Could not load this universe."))
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [id])

  useEffect(() => {
    if (deleteData) dialogRef.current?.showModal()
  }, [deleteData])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmedName = name.trim()
    if (!trimmedName || submitting) return

    setSubmitting(true)
    setError(null)
    setNotice(null)
    try {
      const input = { name: trimmedName, description: description.trim() || null }
      if (id) {
        const updated = await updateUniverse(id, input)
        setName(updated.name)
        setSavedName(updated.name)
        setDescription(updated.description ?? "")
        setNotice("Universe saved.")
      } else {
        const created = await createUniverse(input)
        navigate(`/writer/universe/${created.id}`, { replace: true, state: { returnTo: "/writing-desk" } })
      }
    } catch (error) {
      setError(errorMessage(error, "Could not save this universe."))
    } finally {
      setSubmitting(false)
    }
  }

  function clearForm() {
    setError(null)
    setNotice(null)
    if (id) {
      navigate("/writer/universe", { state: { returnTo } })
    } else {
      setName("")
      setDescription("")
    }
  }

  async function openDelete() {
    if (!id || submitting) return
    setSubmitting(true)
    setError(null)
    try {
      const [universe, allUniverses] = await Promise.all([getUniverseById(id), getUniverses()])
      if (!universe) {
        setNotFound(true)
        return
      }
      setAction("")
      setIncludeCrossLinked(null)
      setTargetId("")
      setDeleteError(null)
      setTargets(allUniverses.filter(candidate => candidate.id !== id && !candidate.archived_at))
      setDeleteData(universe)
    } catch (error) {
      setError(errorMessage(error, "Could not load the universe's contents."))
    } finally {
      setSubmitting(false)
    }
  }

  function closeDelete() {
    if (submitting) return
    dialogRef.current?.close()
    setDeleteData(null)
    setDeleteError(null)
  }

  async function confirmDelete() {
    if (!deleteData || !id || submitting) return
    const projects = containedProjects(deleteData)
    const hasContents = deleteData.series.length > 0 || projects.length > 0
    const selectedAction = hasContents ? action : "delete"
    if (!selectedAction || (selectedAction === "reassign" && !targetId)) return
    const seriesIds = deleteData.series.map(series => series.id)
    const crossLinked = crossLinkedProjects(deleteData)
    if ((selectedAction === "delete" || selectedAction === "archive") &&
        crossLinked.length > 0 && includeCrossLinked === null) return

    setSubmitting(true)
    setDeleteError(null)
    try {
      await removeUniverseWithContents(
        id,
        selectedAction,
        seriesIds,
        projects.map(project => project.id),
        crossLinked.map(project => project.id),
        selectedAction === "delete" || selectedAction === "archive" ? includeCrossLinked : null,
        selectedAction === "reassign" ? targetId : null,
      )
      dialogRef.current?.close()
      navigate(returnTo, { replace: true })
    } catch (error) {
      setDeleteError({
        message: selectedAction === "archive"
          ? "We couldn't archive this universe. Please try again."
          : "We couldn't delete this universe. Please try again.",
        details: errorMessage(error, "No technical details were provided."),
      })
    } finally {
      setSubmitting(false)
    }
  }

  const projects = deleteData ? containedProjects(deleteData) : []
  const hasContents = Boolean(deleteData && (deleteData.series.length || projects.length))
  const crossLinked = deleteData ? crossLinkedProjects(deleteData) : []
  const crossLinkedIds = new Set(crossLinked.map(project => project.id))
  const needsCrossLinkedChoice = crossLinked.length > 0 && (action === "delete" || action === "archive")

  function chooseAction(nextAction: UniverseRemovalAction) {
    setAction(nextAction)
    setIncludeCrossLinked(null)
  }

  function goToDashboard(event: MouseEvent<HTMLAnchorElement>) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    if (dashboardNavigation.current !== null) return
    setReturningToDashboard(true)
    dashboardNavigation.current = setTimeout(() => {
      dashboardNavigation.current = null
      setReturningToDashboard(false)
      navigate("/")
    }, 200)
  }

  return (
    <div className={notFound ? "universe-writer universe-writer--not-found" : "universe-writer"}>
      {!notFound && <h1>{id ? `Edit ${savedName || "Universe"}` : "Create Universe"}</h1>}
      {loading ? (
        <p>Loading universe…</p>
      ) : notFound ? (
        <section className="universe-writer-not-found" aria-labelledby="universe-not-found-title">
          <h1 id="universe-not-found-title">Universe Not Found</h1>
          <img src={graveArtwork} alt="A gravestone with a skull, crossed bones, and the letters RIP." />
          <div className="universe-writer-not-found-copy">
            <p>This universe seems to have fallen into a plot hole. It may have been deleted, or you may no longer have access to it.</p>
            <Link to="/" className={returningToDashboard ? "is-pressed" : undefined} onClick={goToDashboard}>
              Back to Dashboard
            </Link>
          </div>
        </section>
      ) : loadError ? (
        <p className="universe-writer-error" role="alert">{error}</p>
      ) : (
        <form className="universe-writer-form" onSubmit={handleSubmit}>
          <label>
            Name
            <input value={name} onChange={event => setName(event.target.value)} required disabled={submitting} />
          </label>
          <label>
            Description
            <textarea value={description} onChange={event => setDescription(event.target.value)} rows={4} disabled={submitting} />
          </label>
          {error && <p className="universe-writer-error" role="alert">{error}</p>}
          {notice && <p role="status">{notice}</p>}
          <div className="universe-writer-actions">
            <button type="button" onClick={clearForm} disabled={submitting}>Clear</button>
            <button className="universe-writer-primary" type="submit" disabled={submitting || !name.trim()}>
              {submitting ? "Please Wait…" : id ? "Save Universe" : "Create Universe"}
            </button>
          </div>
          {id && (
            <button className="universe-writer-delete" type="button" onClick={() => void openDelete()} disabled={submitting}>
              Delete Universe
            </button>
          )}
        </form>
      )}
      {deleteData && (
        <dialog ref={dialogRef} className="universe-writer-dialog" aria-labelledby="delete-universe-title"
          onCancel={event => { event.preventDefault(); closeDelete() }}>
          <div className="universe-writer-dialog-layout">
            <h2 id="delete-universe-title">Delete {deleteData.name}?</h2>
            <img className="universe-writer-dialog-art" src={deadArtwork} alt="A melted ice cream scoop with a halo beside its fallen cone." />
            <div className="universe-writer-dialog-content">
              {hasContents ? (
                <>
                  <p>This universe contains {deleteData.series.length} series and {projects.length} projects:</p>
                  <ul>
                    {deleteData.series.map(series => <li key={`series-${series.id}`}>Series: {series.name}</li>)}
                    {projects.map(project => <li key={`project-${project.id}`}>Project: {project.name}{crossLinkedIds.has(project.id) ? " (also linked directly to another universe)" : ""}</li>)}
                  </ul>
                  <fieldset disabled={submitting}>
                    <legend>What should happen to its contents?</legend>
                    <label><input type="radio" name="universe-removal" checked={action === "delete"} onChange={() => chooseAction("delete")} /> Delete the universe and its contents</label>
                    <label><input type="radio" name="universe-removal" checked={action === "detach"} onChange={() => chooseAction("detach")} /> Delete the universe and keep its contents</label>
                    <label><input type="radio" name="universe-removal" checked={action === "reassign"} onChange={() => chooseAction("reassign")} /> Move its contents to another universe, then delete it</label>
                    <label><input type="radio" name="universe-removal" checked={action === "archive"} onChange={() => chooseAction("archive")} /> Archive the universe and its contents</label>
                  </fieldset>
                  {action === "delete" && <p>Deleting projects may also delete their associated data. This cannot be undone.</p>}
                  {needsCrossLinkedChoice && (
                    <fieldset disabled={submitting}>
                      <legend>What should happen to projects also linked directly to another universe?</legend>
                      <label>
                        <input type="radio" name="cross-linked-projects" checked={includeCrossLinked === false} onChange={() => setIncludeCrossLinked(false)} />
                        {action === "delete" ? "Keep them and detach them from the deleted series" : "Keep their current archive status"}
                      </label>
                      <label>
                        <input type="radio" name="cross-linked-projects" checked={includeCrossLinked === true} onChange={() => setIncludeCrossLinked(true)} />
                        {action === "delete" ? "Delete them too" : "Archive them too"}
                      </label>
                    </fieldset>
                  )}
                  {action === "reassign" && (
                    <>
                      <p>Projects linked directly to another universe keep that link; projects without a direct universe link remain unlinked.</p>
                      <label className="universe-writer-target">
                        Destination universe
                        <select value={targetId} onChange={event => setTargetId(event.target.value)} disabled={submitting}>
                          <option value="">Select a universe</option>
                          {targets.map(target => <option value={target.id} key={target.id}>{target.name}</option>)}
                        </select>
                        {targets.length === 0 && <span>No other active universes are available.</span>}
                      </label>
                    </>
                  )}
                </>
              ) : <p>This cannot be undone.</p>}
              {deleteError && (
                <div className="universe-writer-dialog-error">
                  <p className="universe-writer-error" role="alert">{deleteError.message}</p>
                  <details>
                    <summary>Technical details</summary>
                    <p>{deleteError.details}</p>
                  </details>
                </div>
              )}
              <div className="universe-writer-actions">
                <button type="button" onClick={closeDelete} disabled={submitting}>Cancel</button>
                <button className="universe-writer-delete" type="button" onClick={() => void confirmDelete()}
                  disabled={submitting || (hasContents && (!action || (action === "reassign" && !targetId))) ||
                    (needsCrossLinkedChoice && includeCrossLinked === null)}>
                  {submitting ? "Please Wait…" : action === "archive" ? "Archive" : "Confirm Delete"}
                </button>
              </div>
            </div>
          </div>
        </dialog>
      )}
    </div>
  )
}

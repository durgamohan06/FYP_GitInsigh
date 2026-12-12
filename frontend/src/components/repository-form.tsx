import { useState, type FormEvent } from "react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui-bits";

export function RepositoryForm({ initialRepo, close, onCreated }: {
  initialRepo: string; close: () => void; onCreated: () => void;
}) {
  const [repo, setRepo] = useState(initialRepo);
  const [value, setValue] = useState("");
  const [busy, setBusy] = useState(false);
  const [privateRepo, setPrivateRepo] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  async function submit(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const token = localStorage.getItem("github_token");
      const response = await fetch(repo ? `/api/repos/${repo}/collaborators` : "/api/repos", {
        method: repo ? "PUT" : "POST",
        headers: { "Content-Type": "application/json", ...(token && { Authorization: "Bearer " + token }) },
        body: JSON.stringify(repo ? { username: value.trim() } : { name: value.trim(), private: privateRepo }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "GitHub declined this request.");
      if (repo) setMessage(data.alreadyCollaborating ? `@${value} already has access.` : `Invitation sent to @${value}.`);
      else {
        setRepo(data.repository);
        setMessage("Repository created.");
        onCreated();
      }
      setValue("");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Check your connection and try again.");
    } finally { setBusy(false); }
  }
  return <Dialog open onOpenChange={open => { if (!open && !busy) close(); }}>
    <DialogContent>
      <DialogTitle>{repo ? "Invite a collaborator" : "New repository"}</DialogTitle>
      <DialogDescription>{repo ? `Invite a GitHub user to contribute to ${repo} with write access.` : "Create a repository in your connected GitHub account."}</DialogDescription>
      <form onSubmit={submit} className="grid gap-4">
        <label className="grid gap-2 text-sm">{repo ? "GitHub username" : "Repository name"}
          <input required value={value} disabled={busy} onChange={e => setValue(e.target.value)} className="h-10 rounded-lg border border-border bg-background px-3" />
        </label>
        {!repo && <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={privateRepo} disabled={busy} onChange={e => setPrivateRepo(e.target.checked)} /> Private repository</label>}
        {message && <p role="status">{message}</p>}
        {error && <p role="alert" className="text-destructive">{error}</p>}
        <div className="flex justify-end gap-2"><Button type="button" variant="secondary" disabled={busy} onClick={close}>Done</Button>
          <Button disabled={busy || !value.trim()}>{busy ? "Submitting…" : repo ? "Send invitation" : "Create repository"}</Button></div>
      </form>
    </DialogContent>
  </Dialog>;
}

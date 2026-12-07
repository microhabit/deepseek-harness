/**
 * Wait-releasing input classification shared by blocking tool waits.
 *
 * A next-step message releases a blocking tool wait (shell foreground waits,
 * the `job_output` wait) when the human authored it as a chat steer — or when
 * its producer explicitly marked it with `source.interrupt === true`. The mark
 * is how a non-human producer (an approval broker, a future urgent channel)
 * says "this cannot die behind a long wait" WITHOUT masquerading as the human:
 * `source.kind === 'user'` is human-attested input and carries authority
 * elsewhere (goal tools, repeat-loop guards, prompt attribution), so it must
 * never be borrowed for delivery urgency. Plugin notices and injected context
 * omit the mark and stay queued for the next step.
 *
 * FIXME(#5965): which delivery interrupts a wait belongs to a shared steer
 * signal raised by the input entry points; until that exists, the blocking
 * waits subscribe to `agent/inbox/inserted` and filter with this predicate.
 */
export function releasesWaitOnInput(message: { readonly source: { readonly kind: string; readonly interrupt?: unknown } }): boolean {
  return message.source.kind === 'user' || message.source.interrupt === true
}

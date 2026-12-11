- button "Subagent run completed {{clock}}" [expanded]:
  - text: Subagent run completed
  - time: {{clock}}
- paragraph: This notification triggered this response.
- text: Background subagent agent-1 finished and will do no further work unless you send it more.Its closing message:## Research result The original child reply stays available.

- button "Subagent run stopped {{clock}}" [expanded]:
  - text: Subagent run stopped
  - time: {{clock}}
- paragraph: This notification triggered this response.
- text: Background subagent agent-1 was stopped before it finished.Its closing message:## Research result The original child reply stays available.

- button "Subagent run failed {{clock}}" [expanded]:
  - text: Subagent run failed
  - time: {{clock}}
- paragraph: This notification triggered this response.
- text: Background subagent agent-1 failed before it finished. You can continue it with `send_message`; it retains the full history of what it already executed, so prefer continuing it over redoing its work - repeated side effects may be unsafe.Its closing message:## Research result The original child reply stays available.

- button "Subagent reached the token limit {{clock}}" [expanded]:
  - text: Subagent reached the token limit
  - time: {{clock}}
- paragraph: This notification triggered this response.
- text: Background subagent agent-1 ran out of room before it finished.Its closing message:## Research result The original child reply stays available.

- button "Subagent declined the task {{clock}}" [expanded]:
  - text: Subagent declined the task
  - time: {{clock}}
- paragraph: This notification triggered this response.
- text: Background subagent agent-1 declined the task.Its closing message:## Research result The original child reply stays available.

- button "Subagent run completed {{clock}}" [expanded]:
  - text: Subagent run completed
  - time: {{clock}}
- paragraph: This notification triggered this response.
- text: Background subagent agent-1 finished and will do no further work unless you send it more.It left no closing message.

- button "Subtask status updated {{clock}}" [expanded]:
  - text: Subtask status updated
  - time: {{clock}}
- paragraph: This notification triggered this response.
- text: Background subagent finished.

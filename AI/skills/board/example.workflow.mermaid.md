# Bug-fix workflow

```mermaid
flowchart TD
    T([task]) --> I

    I["<b>investigator</b><br/>1 task to In Progress<br/>2 local worktree + task dir<br/>3 find the cause + acceptance table"]
    Q["<b>qc (unit)</b> with /tester<br/>1 write interfaces<br/>2 write unit tests, run them (red)"]
    D["<b>developer</b><br/>write the code<br/>unit tests green"]
    E["<b>qc (e2e)</b> with /tester<br/>+ core-frontend docs/e2e-tests.md rules<br/>write the e2e in core-frontend /e2e<br/>check-tags passed (e2e not run)"]
    O["<b>operation</b><br/>1 commit + push once<br/>2 create PR + reviewer<br/>3 in parallel: 3.1 run e2e, update report.table.md<br/>and 3.2 reply to PR comments<br/>(pipeline runs in the background from the push)<br/>4 wait for all pipelines<br/>5 move task to review<br/>(flagged ticket: ask the user first)<br/>6 clean up: stop own stack by exact PID, keep report server"]
    DONE([done])

    I --> Q
    Q --> D
    D --> E
    E --> O
    O -->|all green| DONE
    I -.->|no tests needed| D
    I -.->|nothing to change| O
    Q -.->|no code needed| E
    D -.->|no user-visible change| O
    O -.->|code fails| D
    O -.->|e2e spec wrong| E
    D -.->|spec wrong| Q
    E -.->|code wrong| D
    Q -.->|table wrong| I
```

Solid arrows are the normal way. Dotted arrows either go back when a step fails, or skip a step that has no work (each job hands to the next job that has work). QC works twice: unit tests **before** the code, the e2e **after** the developer, so the e2e is written against the real, finished UI. Details of each step are in its job file.

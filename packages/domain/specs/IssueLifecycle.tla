---- MODULE IssueLifecycle ----
EXTENDS Naturals
VARIABLE state
VARIABLE everStarted

States == {"backlog", "unstarted", "started", "completed", "cancelled"}
Startable == {"backlog", "unstarted"}
Cancellable == {"backlog", "unstarted", "started"}
Reopenable == {"completed", "cancelled"}

Init == state = "backlog" /\ everStarted = FALSE

Start ==
  /\ state \in Startable
  /\ state' = "started"
  /\ everStarted' = TRUE

Complete ==
  /\ state = "started"
  /\ state' = "completed"
  /\ everStarted' = everStarted

Cancel ==
  /\ state \in Cancellable
  /\ state' = "cancelled"
  /\ everStarted' = everStarted

Reopen ==
  /\ state \in Reopenable
  /\ state' = "backlog"
  /\ everStarted' = everStarted

Unstart ==
  /\ state = "started"
  /\ state' = "unstarted"
  /\ everStarted' = everStarted

Backlog ==
  /\ state \in {"unstarted", "started"}
  /\ state' = "backlog"
  /\ everStarted' = everStarted

Next == Start \/ Complete \/ Cancel \/ Reopen \/ Unstart \/ Backlog
Spec == Init /\ [][Next]_<<state, everStarted>>

TypeOK == state \in States /\ everStarted \in BOOLEAN
CompletedImpliesStarted == state /= "completed" \/ everStarted
====

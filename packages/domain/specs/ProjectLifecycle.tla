---- MODULE ProjectLifecycle ----
EXTENDS Naturals
VARIABLE state
VARIABLE everStarted

States == {"planned", "inProgress", "paused", "completed", "cancelled"}

Init == state = "planned" /\ everStarted = FALSE

Start == state = "planned" /\ state' = "inProgress" /\ everStarted' = TRUE
Pause == state = "inProgress" /\ state' = "paused" /\ everStarted' = everStarted
Resume == state = "paused" /\ state' = "inProgress" /\ everStarted' = everStarted
Complete == state = "inProgress" /\ state' = "completed" /\ everStarted' = everStarted
Cancel == state \in {"planned", "inProgress", "paused"} /\ state' = "cancelled" /\ everStarted' = everStarted
Reopen == state \in {"completed", "cancelled"} /\ state' = "planned" /\ everStarted' = everStarted

Next == Start \/ Pause \/ Resume \/ Complete \/ Cancel \/ Reopen
Spec == Init /\ [][Next]_<<state, everStarted>>

TypeOK == state \in States /\ everStarted \in BOOLEAN
CompletedImpliesStarted == state /= "completed" \/ everStarted
====

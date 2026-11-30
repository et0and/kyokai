---- MODULE BoardDrag ----
EXTENDS Naturals
VARIABLE state
VARIABLE everGrabbed

States == {"idle", "dragging", "dropping", "error"}

Init == state = "idle" /\ everGrabbed = FALSE

Grab == state = "idle" /\ state' = "dragging" /\ everGrabbed' = TRUE
Hover == state = "dragging" /\ state' = "dragging" /\ everGrabbed' = everGrabbed
Drop == state = "dragging" /\ state' = "dropping" /\ everGrabbed' = everGrabbed
Fail == state \in {"dragging", "dropping"} /\ state' = "error" /\ everGrabbed' = everGrabbed
Cancel == state = "dragging" /\ state' = "idle" /\ everGrabbed' = everGrabbed
Reset == state \in {"dropping", "error"} /\ state' = "idle" /\ everGrabbed' = everGrabbed

Next == Grab \/ Hover \/ Drop \/ Fail \/ Cancel \/ Reset
Spec == Init /\ [][Next]_<<state, everGrabbed>>

TypeOK == state \in States /\ everGrabbed \in BOOLEAN
DroppingImpliesGrabbed == state /= "dropping" \/ everGrabbed
====

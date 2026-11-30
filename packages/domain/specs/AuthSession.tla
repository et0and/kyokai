---- MODULE AuthSession ----
EXTENDS Naturals
VARIABLE state
VARIABLE everAttempted

States == {"signedOut", "signingIn", "signedIn", "failed"}

Init == state = "signedOut" /\ everAttempted = FALSE

SignIn == state \in {"signedOut", "failed"} /\ state' = "signingIn" /\ everAttempted' = TRUE
Success == state = "signingIn" /\ state' = "signedIn" /\ everAttempted' = everAttempted
Failure == state = "signingIn" /\ state' = "failed" /\ everAttempted' = everAttempted
SignOut == state \in {"signingIn", "signedIn", "failed"} /\ state' = "signedOut" /\ everAttempted' = everAttempted

Next == SignIn \/ Success \/ Failure \/ SignOut
Spec == Init /\ [][Next]_<<state, everAttempted>>

TypeOK == state \in States /\ everAttempted \in BOOLEAN
SignedInImpliesAttempt == state /= "signedIn" \/ everAttempted
====

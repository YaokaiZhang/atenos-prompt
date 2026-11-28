"use client";
import { Scene } from "./Scene";
import { Cascade } from "./Cascade";
import { MirrorFlow } from "./MirrorFlow";
import { LoopRing } from "./LoopRing";
import { BlindReplay } from "./BlindReplay";
import { Outputs } from "./Outputs";
import { BankCase } from "./BankCase";

/** The case in six chapters: the problem, the mirror, the loop, trust, outputs, a second industry. */
export function Story() {
  return (
    <div aria-label="How Undertow works">
      <Scene
        id="problem"
        index={1}
        kicker="The problem"
        duration={2400}
        title={<>A fix is<br />a new move</>}
        body="Doctors know a drug for a side effect can cause its own. Strategy teams assume a fix works the day it is decided."
        visual={(p) => <Cascade p={p} />}
      />
      <Scene
        id="mirror"
        index={2}
        kicker="Your own company"
        duration={4000}
        title={<>Your company<br />is an actor too</>}
        body="Undertow builds a model of your company from its records. Every fix goes through it first, and may arrive late, partly, or not at all."
        visual={(p) => <MirrorFlow p={p} />}
      />
      <Scene
        id="loop"
        index={3}
        kicker="The loop"
        duration={6000}
        title={<>Every problem<br />stays on the list</>}
        body="Each new fix is played like a new move, then checked against every problem found so far. Until things calm down, or spiral."
        visual={(p) => <LoopRing p={p} />}
      />
      <Scene
        id="trust"
        index={4}
        kicker="Why trust it"
        duration={3000}
        title={<>First, it replays<br />a past decision</>}
        body="It sees only what your team knew that day, then compares with what really happened."
        visual={(p) => <BlindReplay p={p} />}
      />
      <Scene
        id="outputs"
        index={5}
        kicker="What you get"
        duration={2200}
        title={<>A verdict,<br />a cost, a date</>}
        body="Every option, played out. Plus the decision points and signals to watch."
        visual={(p) => <Outputs p={p} />}
      />
      <Scene
        id="bank"
        index={6}
        kicker="Any industry"
        duration={3800}
        title={<>Same loop,<br />a bank</>}
        body="A promise made at the top reaches customers through a call centre built for last year."
        visual={(p) => <BankCase p={p} />}
      />
    </div>
  );
}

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
        title={<>A fix is<br />a new move</>}
        body="Doctors know a drug for a side effect can cause its own. Strategy teams assume a fix works the day it is decided."
        visual={(p) => <Cascade p={p} />}
      />
      <Scene
        id="mirror"
        index={2}
        kicker="The mirror"
        duration={9000}
        title={<>Your company<br />is an actor too</>}
        body="Undertow builds a mirror of your company from its records. Every fix passes through it first."
        visual={(p) => <MirrorFlow p={p} />}
      />
      <Scene
        id="loop"
        index={3}
        kicker="The loop"
        duration={11000}
        title={<>Every break<br />stays a test</>}
        body="Each fix is played as a new move and re-checked against every problem found so far. Until it settles, or spirals."
        visual={(p) => <LoopRing p={p} />}
      />
      <Scene
        id="trust"
        index={4}
        kicker="Step zero: trust"
        duration={7500}
        title={<>It replays your<br />last decision blind</>}
        body="Only the data you had that day. Then it scores what it would have caught."
        visual={(p) => <BlindReplay p={p} />}
      />
      <Scene
        id="outputs"
        index={5}
        kicker="What you get"
        duration={7000}
        title={<>A verdict,<br />a cost, a date</>}
        body="Every option, played out. Plus the decision points and signals to watch."
        visual={(p) => <Outputs p={p} />}
      />
      <Scene
        id="bank"
        index={6}
        kicker="Any industry"
        duration={9000}
        title={<>Same loop,<br />a bank</>}
        body="A promise made at the top reaches customers through a call centre built for last year."
        visual={(p) => <BankCase p={p} />}
      />
    </div>
  );
}

"use client";
import { Scene } from "./Scene";
import { Cascade } from "./Cascade";
import { RoundsTimeline } from "./RoundsTimeline";
import { MirrorFlow } from "./MirrorFlow";
import { EvidenceCards } from "./EvidenceCards";
import { FlipStory } from "./FlipStory";
import { FixStory } from "./FixStory";
import { Outputs } from "./Outputs";
import { BlindReplay } from "./BlindReplay";
import { BankCase } from "./BankCase";

/** The case in chapters, building to the ranking flip. */
export function Story() {
  return (
    <div aria-label="How Undertow works">
      <Scene id="problem" index={1} kicker="The problem" duration={3200}
        title={<>Every plan<br />makes two guesses</>}
        body="How others will react. And that your own company will carry it out at once, perfectly."
        visual={(p) => <Cascade p={p} />} />
      <Scene id="rounds" index={2} kicker="Rehearse in rounds" duration={3600}
        title={<>Played forward<br />on the real calendar</>}
        body="Each round reacts to the one before. Vireon's growth move, round by round."
        visual={(p) => <RoundsTimeline p={p} />} />
      <Scene id="company" index={3} kicker="Your company is an actor" duration={3200}
        title={<>Your company<br />answers too</>}
        body="Other tools play the customers and rivals. Undertow also plays the company that has to carry the move out."
        visual={(p) => <MirrorFlow p={p} />} />
      <Scene id="evidence" index={4} kicker="Learned from records" duration={3200}
        title={<>Every answer<br />shows its evidence</>}
        body="Past cases, contracts, company rules. Where there are none, it says “guess” and turns it into a dated question."
        visual={(p) => <EvidenceCards p={p} />} />
      <Scene id="flip" index={5} kicker="The blind spot that flips the decision" duration={9000} wide threshold={0.55}
        title={<>On paper, A wins.<br /><span className="text-break">Through Vireon, it drops.</span></>}
        body="The Southeast Asia plan would be run by people paid to grow the US. One rule, signed at the December pay review, puts it first again."
        visual={(p) => <FlipStory p={p} />} />
      <Scene id="fix" index={6} kicker="Testing a fix" duration={5200}
        title={<>Every fix is<br />played back</>}
        body="A fix is a new move. It can settle, or set off something bigger."
        visual={(p) => <FixStory p={p} />} />
      <Scene id="outputs" index={7} kicker="What you leave with" duration={2600} wide
        title={<>The options, compared</>}
        body="Verdicts with and without the pay change, the euros at stake, the last date to act, and the questions still open."
        visual={(p) => <Outputs p={p} />} />
      <Scene id="trust" index={8} kicker="Why trust it" duration={3000}
        title={<>First, it replays<br />a past decision</>}
        body="It sees only what your team knew that day, then compares with what really happened."
        visual={(p) => <BlindReplay p={p} />} />
      <Scene id="other" index={9} kicker="Any industry" duration={3400}
        title={<>Same rehearsal,<br />a supermarket</>}
        body="A price cut on 500 staples. The rival answers. So do the stores."
        visual={(p) => <BankCase p={p} />} />
    </div>
  );
}

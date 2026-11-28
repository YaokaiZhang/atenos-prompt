"use client";
import { Scene } from "./Scene";
import { Cascade } from "./Cascade";
import { MirrorFlow } from "./MirrorFlow";
import { FlipStory } from "./FlipStory";
import { FixStory } from "./FixStory";

/** The case in four chapters, building to the ranking flip. */
export function Story() {
  return (
    <div aria-label="How Undertow works">
      <Scene id="problem" index={1} kicker="The problem" duration={3200}
        title={<>Every plan<br />makes two guesses</>}
        body="How others will react. And that your own company will carry it out at once, perfectly."
        visual={(p) => <Cascade p={p} />} />
      <Scene id="company" index={2} kicker="Your company is an actor" duration={3200}
        title={<>Your company<br />answers too</>}
        body="Undertow learns each party's habits from records, and plays the move round by round on the real calendar. Every key answer names its evidence, or says “guess”."
        visual={(p) => <MirrorFlow p={p} />} />
      <Scene id="flip" index={3} kicker="The blind spot that flips the decision" duration={9000} wide threshold={0.55}
        title={<>On paper, A wins.<br /><span className="text-break">Through Vireon, it drops.</span></>}
        body="The Southeast Asia plan would be run by people paid to grow the US. One rule, signed at the December pay review, puts it first again."
        visual={(p) => <FlipStory p={p} />} />
      <Scene id="fix" index={4} kicker="Testing a fix" duration={5200}
        title={<>Every fix is<br />played back</>}
        body="A fix is a new move. It can settle, or set off something bigger."
        visual={(p) => <FixStory p={p} />} />
    </div>
  );
}

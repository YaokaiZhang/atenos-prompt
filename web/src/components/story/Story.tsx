"use client";
import { Scene } from "./Scene";
import { Cascade } from "./Cascade";
import { CheckFlow } from "./CheckFlow";
import { FlipStory } from "./FlipStory";
import { FixStory } from "./FixStory";

/** The problem, then the three steps: check the records, rehearse in rounds, test fixes. */
export function Story() {
  return (
    <div aria-label="How Undertow works">
      <Scene id="problem" kicker="The problem" duration={3200}
        title={<>Every plan<br />makes two guesses</>}
        body="How others will react, and that your own team will carry it out."
        visual={(p) => <Cascade p={p} />} />
      <Scene id="check" step={1} kicker="Check the records" duration={3200}
        title={<>Your records<br /><span className="text-break">disagree</span></>}
        body="Before any role-play, the AI checks your documents against each other."
        visual={(p) => <CheckFlow p={p} />} />
      <Scene id="flip" step={2} kicker="Rehearse in rounds" duration={9000} wide threshold={0.55}
        title={<>On paper, A wins.<br /><span className="text-break">In practice, it drops.</span></>}
        body="Every party reacts, round by round. Here, the people running A are paid to grow the US. One pay change puts it first again."
        visual={(p) => <FlipStory p={p} />} />
      <Scene id="fix" step={3} kicker="Test fixes" duration={11000} wide
        title={<>Found a problem? Try a fix.<br /><span className="text-inside">Then rehearse it again.</span></>}
        body="Everyone reacts to the fix, too."
        visual={(p) => <FixStory p={p} />} />
    </div>
  );
}

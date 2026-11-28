"use client";
import { Scene } from "./Scene";
import { Cascade } from "./Cascade";
import { CheckFlow } from "./CheckFlow";
import { FlipStory } from "./FlipStory";
import { FixStory } from "./FixStory";
import { CHECK_LINE } from "@/lib/vireon";

/** The problem, then the three steps: check the records, rehearse in rounds, test fixes. */
export function Story() {
  return (
    <div aria-label="How Undertow works">
      <Scene id="problem" kicker="The problem" duration={3200}
        title={<>Every plan<br />makes two guesses</>}
        body="How others will react. And that your own company will carry it out at once, perfectly."
        visual={(p) => <Cascade p={p} />} />
      <Scene id="check" step={1} kicker="Check the records" duration={3200}
        title={<>Your records<br /><span className="text-break">disagree</span></>}
        body={<>Before any role-play, Undertow checks your own documents against each other, and cites each one. <span className="font-semibold text-ink">{CHECK_LINE}</span></>}
        visual={(p) => <CheckFlow p={p} />} />
      <Scene id="flip" step={2} kicker="Rehearse in rounds" duration={9000} wide threshold={0.55}
        title={<>On paper, A wins.<br /><span className="text-break">Through Vireon, it drops.</span></>}
        body="Every party plays from its own records, and each answer names its evidence or says “guess”. With the pay conflict loaded in, the Southeast Asia plan drops. One rule at the December pay review puts it first again."
        visual={(p) => <FlipStory p={p} />} />
      <Scene id="fix" step={3} kicker="Test fixes" duration={5200}
        title={<>Every fix is<br />played back</>}
        body="A fix is a new move. It can settle, or set off something bigger."
        visual={(p) => <FixStory p={p} />} />
    </div>
  );
}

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
        body="First, how others will react. Second, that your own company will carry the plan out at once, and perfectly."
        visual={(p) => <Cascade p={p} />} />
      <Scene id="check" step={1} kicker="Check the records" duration={3200}
        title={<>Your records<br /><span className="text-break">disagree</span></>}
        body={<>Before any role-play, the AI checks your documents against each other. Every finding names its source. <span className="font-semibold text-ink">{CHECK_LINE}</span></>}
        visual={(p) => <CheckFlow p={p} />} />
      <Scene id="flip" step={2} kicker="Rehearse in rounds" duration={9000} wide threshold={0.55}
        title={<>On paper, A wins.<br /><span className="text-break">In practice, it drops.</span></>}
        body={<>
          <span className="block text-lg font-semibold text-ash-700">Each round: you make the move, the other parties react, your company responds. Then the next round starts. At the end, the options are compared.</span>
          <span className="mt-3 block">In the worked example, a pump maker plans to grow in Southeast Asia. But the people running the plan are paid to grow the US, so it drops. One pay change at the December review puts it first again.</span>
        </>}
        visual={(p) => <FlipStory p={p} />} />
      <Scene id="fix" step={3} kicker="Test fixes" duration={5200}
        title={<>Every fix is<br />played back</>}
        body="A fix is played back as a new move. It settles (the problem stops) or spirals (it sets off a bigger one)."
        visual={(p) => <FixStory p={p} />} />
    </div>
  );
}

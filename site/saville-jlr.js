/* Original independent practice. No proprietary JLR questions or scoring key. */
(function () {
  'use strict';
  window.SavilleJLR = {
    version: '2026.12.09',
    title: 'JLR preparation',
    disclaimer: 'Original practice for learning how to weigh workplace actions. Suggested ratings are explained judgments, not JLR answers or an employer pass prediction. Several actions can be effective. Evaluate each action independently, using only the scenario.',
    ratingLabels: ['Extremely ineffective', 'Rating 2', 'Rating 3', 'Unsure', 'Fairly effective', 'Rating 6', 'Extremely effective'],
    scaleNote: 'This original text practice uses seven points, matching the number shown in the official JLR example. Its example labels 1 Extremely Ineffective, 4 Unsure, 5 Fairly Effective and 7 Extremely Effective. The other positions are left numbered here. Live scenarios are presented in video; these exercises are independent text practice. Suggested ratings are judgments to discuss, not a proprietary answer key.',
    reflectionNote: 'These original statements are for honest reflection, not a personality test score. There are no preferred answers. Think about your usual behaviour in work, education, volunteering or group projects. No personality type or employer fit is inferred.',
    reflectionScale: { min: 1, max: 9, low: 'Very strongly disagree', high: 'Very strongly agree' },
    guide: [
      { title: 'Match your route', text: 'The published JLR preparation page points Level 6/7 apprentices to Swift Comprehension, Level 3 apprentices to Swift Apprentice, and undergraduate/graduate applicants to Swift Analysis. Check your invitation for your own assessment.' },
      { title: 'Situational judgement', text: 'JLR describes video situations followed by four actions. Rate the effectiveness of each action; the assessment is untimed. Our original text exercises focus on the reasoning behind your choices.' },
      { title: 'Work preferences', text: 'Match 6.5 uses blocks of six statements on a nine-point agreement scale; tied ratings may lead to most/least choices. Answer honestly. Our statements provide unscored reflection only.' },
      { title: 'Plan the session', text: 'JLR suggests setting aside one hour for the three assessments together. That is preparation time to allow, not a single shared timer. The aptitude sections have their own time limits.' },
      { title: 'A useful decision sequence', text: 'Check the facts and immediate risk. Consider who is affected, what you can responsibly do yourself, and when specialist help or a decision is needed. Prefer actions that address the problem while keeping the right people informed.' },
      { title: 'Use the explanation', text: 'Compare the trade-offs in the explanation with your own reasoning. A nearby rating can be defensible; the purpose is to improve judgment rather than memorise a supposedly perfect number.' }
    ],
    sources: [
      { label: 'Official JLR candidate preparation', url: 'https://www.savilleassessment.com/jaguar-land-rover-preparation-guide' },
      { label: 'Saville candidate portal', url: 'https://www.savilleassessment.com/candidates' },
      { label: 'Official practice tests', url: 'https://www.savilleassessment.com/practice-tests' }
    ],
    scenarios: [
      {
        id: 'jlr-safety-01', title: 'A change before the test',
        situation: 'You are helping an engineer prepare a prototype test. A cable is routed differently from the approved setup shown in the checklist. You are not qualified to decide whether that change is safe. The test is due to start in ten minutes, and the responsible engineer is in a nearby meeting.',
        actions: [
          { text: 'Keep the test on hold and contact the responsible engineer, explaining the exact difference and asking for the setup to be checked.', rating: 7, reason: 'This contains the immediate uncertainty and gets a decision from the person with the relevant responsibility. Specific observations make a quick, proportionate check possible.' },
          { text: 'Ask another apprentice whether they have seen the arrangement before, then start if they recognise it.', rating: 1, reason: 'Familiarity is not approval, and neither of you is qualified to resolve the safety uncertainty. Starting would commit the team to a test before the concern has been checked.' },
          { text: 'Keep the test on hold, compare the checklist with the current setup, and gather the relevant details for the engineer without changing anything.', rating: 6, reason: 'Gathering accurate information while keeping the test on hold is helpful and stays within your competence. It would be stronger to contact the engineer immediately rather than allow the review to delay notification.' },
          { text: 'Move the cable yourself to match the picture so that the test can start on schedule.', rating: 2, reason: 'The picture may not capture why the setup changed, and you are not authorised to judge or modify it. The intention is to restore the approved setup, but the appropriate next step is a qualified check.' }
        ],
        tip: 'When an unresolved issue could affect safety, keeping the activity on hold and obtaining qualified review can be both proactive and proportionate.'
      },
      {
        id: 'jlr-data-02', title: 'An awkward data point',
        situation: 'Your team is preparing a report on a trial process. One result is much worse than the others. You cannot yet tell whether it is a recording error or a genuine event. The report is due this afternoon, and the project lead asks you to make the chart clearer.',
        actions: [
          { text: 'Remove the result from the chart because it is unusual, and present the cleaner trend without mentioning the removal.', rating: 1, reason: 'This hides a material decision about the evidence and could make the process appear more reliable than the data supports. An unusual result requires investigation or transparent treatment, not silent deletion.' },
          { text: 'Check the original record, keep the result visible, and tell the lead what is known and what still needs confirming.', rating: 7, reason: 'This combines investigation with honest reporting. The lead can make a timely decision while the uncertainty remains visible and traceable.' },
          { text: 'Prepare a clearly labelled comparison with and without the result, and ask the lead how to describe the unresolved uncertainty.', rating: 6, reason: 'A sensitivity comparison can show why the result matters without concealing it. Checking the original record would further strengthen the evidence before a conclusion is drawn.' },
          { text: 'Keep the full data in the appendix but use a chart without the unusual result in the main report, without adding an explanation beside it.', rating: 3, reason: 'The data is technically retained, but the main chart could still mislead a reader who does not notice the appendix. The exclusion needs a visible explanation and a defensible reason.' }
        ],
        tip: 'Distinguish improving presentation from changing the evidence. Make unresolved limitations visible where they affect the conclusion.'
      },
      {
        id: 'jlr-information-03', title: 'A supplier needs the file',
        situation: 'An approved supplier needs a drawing to complete a review. The usual sharing system is temporarily unavailable. The drawing is marked confidential, and you do not know whether a personal file-sharing link is permitted. A colleague suggests using one to avoid delaying the review.',
        actions: [
          { text: 'Tell the supplier there may be a delay and ask the project owner or information-security contact for an approved alternative.', rating: 7, reason: 'This protects the information while actively seeking a workable route. Communicating the likely delay helps the supplier and project owner adjust their plans.' },
          { text: 'Upload the drawing to your personal account but send the link only to the approved supplier contact.', rating: 1, reason: 'The intended recipient being approved does not make an unapproved storage service acceptable. The action moves confidential information outside the known controls without permission.' },
          { text: 'Check the published sharing guidance and the system status, then promptly raise the issue if no approved option is available.', rating: 6, reason: 'Using documented guidance is a sensible independent first step. It is most useful when done promptly so that the delay is communicated and an owner can make the necessary decision.' },
          { text: 'Wait for the system to recover and leave the supplier to follow up if the missing file affects their deadline.', rating: 3, reason: 'Keeping the file within approved systems is sensible, but leaving the supplier uninformed creates avoidable uncertainty and wastes an opportunity to agree another authorised route.' }
        ],
        tip: 'A good response can protect information and keep work moving. Look for an approved alternative and communicate constraints early.'
      },
      {
        id: 'jlr-priorities-04', title: 'Two important deadlines',
        situation: 'Two project leads have each asked you to finish a task by the end of the day. Both tasks need several hours, so completing both to the expected quality is unlikely. Neither lead knows about the other task. You have not yet agreed which task takes priority.',
        actions: [
          { text: 'Explain the conflict to both leads, give realistic estimates, and ask them to agree the priority or a reduced scope.', rating: 7, reason: 'This makes the constraint visible to the people who can resolve it. Clear estimates and options support a useful decision instead of simply passing on a problem.' },
          { text: 'Start the task you find easiest and tell the other lead at the end of the day if there was not enough time.', rating: 3, reason: 'Ease alone does not establish business priority. Delayed communication removes the chance to change scope, reassign work or protect the more important deadline.' },
          { text: 'Send both leads an estimate of what you can complete today and propose an order based on the dependencies you understand.', rating: 6, reason: 'A reasoned proposal is helpful and shows ownership. Make sure the relevant leads confirm the trade-off, rather than assuming that sending the message settles their competing priorities.' },
          { text: 'Divide the available time equally, aiming to produce a useful draft of each task, and send both leads a progress update halfway through.', rating: 5, reason: 'This offers partial progress and some communication, but equal time is not necessarily the right allocation. One task may have a dependency that makes an early priority decision essential.' }
        ],
        tip: 'When deadlines conflict, give the decision-makers realistic information and practical options before the conflict becomes a missed commitment.'
      },
      {
        id: 'jlr-improvement-05', title: 'An idea for reducing waste',
        situation: 'During a supervised placement, you notice that a process often leaves equipment running during a scheduled idle period. You think a change could reduce energy use, but you do not know the restart requirements or whether the equipment supports other work. Your supervisor invites improvement suggestions.',
        actions: [
          { text: 'Collect observations without changing the process, then ask the supervisor whether a controlled review of energy use and restart needs would be worthwhile.', rating: 7, reason: 'This turns an observation into a testable proposal while acknowledging constraints and avoiding unauthorised changes. It gives the supervisor evidence to assess the opportunity.' },
          { text: 'Switch the equipment off during the next idle period and compare how much energy is saved.', rating: 1, reason: 'The experiment could disrupt other work or create restart problems. A useful improvement idea still needs appropriate review and permission before the process changes.' },
          { text: 'Raise the observation at the next improvement meeting and ask people who run the process why the equipment remains on.', rating: 6, reason: 'This seeks practical knowledge and invites collaboration. Specific observations or a small amount of data would make the discussion more productive, but asking first is a constructive step.' },
          { text: 'Submit a suggestion that the equipment should always be shut down during idle periods, using an estimate of the potential energy saving.', rating: 5, reason: 'Submitting the idea is constructive and does not itself change the process. However, the recommendation is more certain than the evidence supports and should acknowledge the unknown operating requirements.' }
        ],
        tip: 'Improve a process by understanding why it works as it does, then propose a controlled change with measurable benefits and clear constraints.'
      },
      {
        id: 'jlr-teamwork-06', title: 'A quiet contribution',
        situation: 'A newer team member has sent you a useful analysis before a group meeting. During the meeting, they begin explaining it but are interrupted twice. The discussion then moves on without considering the analysis. You are also relatively new to the team.',
        actions: [
          { text: 'At a suitable pause, say that the analysis may help answer the current question and invite the team member to finish their explanation.', rating: 7, reason: 'This links inclusion to the work the group is doing and gives the author ownership of the contribution. It redirects the discussion without assuming why the interruptions happened.' },
          { text: 'Explain their analysis yourself so that it is heard, without saying whose work it is.', rating: 3, reason: 'The information might reach the group, but omitting credit removes the colleague’s ownership and opportunity to contribute. The useful intention does not justify presenting their work as unattributed material.' },
          { text: 'After the meeting, check whether they want help circulating the analysis with their name on it and asking for feedback.', rating: 6, reason: 'This respects their choice and can recover a missed contribution. Raising it during the meeting would be more timely if the decision is still being made.' },
          { text: 'Speak to the chair privately after the meeting about giving everyone enough time, without mentioning the analysis itself.', rating: 5, reason: 'This may improve how future meetings run, but it does not ensure that the current decision benefits from the missing evidence. The immediate work issue still needs attention.' }
        ],
        tip: 'Support both the quality of the decision and the person’s ownership of their contribution. Avoid assuming that speaking for someone is always helpful.'
      },
      {
        id: 'jlr-customer-07', title: 'A late accessibility concern',
        situation: 'Your group is demonstrating an internal dashboard next week. A user points out that two status colours are difficult for them to distinguish. Adding labels would address the issue, but it will take time from a cosmetic animation the team planned to finish. You can propose changes but cannot decide the scope alone.',
        actions: [
          { text: 'Show the team the user feedback, explain the label option and time trade-off, and recommend agreeing an accessible version before polishing the animation.', rating: 7, reason: 'This connects a real usability barrier to a practical solution and a clear trade-off. It invites the team’s scope decision while giving a reasoned recommendation.' },
          { text: 'Tell the user that the dashboard follows the agreed colours and suggest asking someone else to interpret it during the demonstration.', rating: 2, reason: 'This leaves a known usability barrier in place and shifts the burden to the user. It misses a reasonable opportunity to improve the product within the team’s planning process.' },
          { text: 'Create a small example with text labels and take it to the next planning discussion so that the team can assess the change.', rating: 6, reason: 'A concrete example can make the choice easier and reduces uncertainty about the solution. Make sure the issue is raised promptly enough to influence next week’s demonstration.' },
          { text: 'Add the labels yourself and remove the unfinished animation without discussing the change with the team.', rating: 3, reason: 'The usability improvement is valuable, but the action bypasses the agreed scope decision and may create coordination problems. A short discussion could secure the same benefit with clear ownership.' }
        ],
        tip: 'Translate user feedback into a workable proposal, including the effort and trade-off. Good intentions still benefit from clear team agreement.'
      },
      {
        id: 'jlr-feedback-08', title: 'Feedback that feels unfair',
        situation: 'Your supervisor returns a technical summary with several comments saying that the conclusion is unclear. You worked hard on the document and believe some comments reflect a misunderstanding. A revised version is needed tomorrow, and the supervisor has offered a short discussion this afternoon.',
        actions: [
          { text: 'Identify the main points you are unsure about, discuss them with the supervisor, and confirm what a clear revised conclusion needs to communicate.', rating: 7, reason: 'This uses the available feedback opportunity and turns disagreement into specific clarification. It protects time for revision and helps you learn what the reader needs.' },
          { text: 'Rewrite the conclusion using the comments you understand, then ask the supervisor to confirm that you have interpreted the remaining comments correctly.', rating: 6, reason: 'This makes useful progress while checking uncertain points. It works best when the check happens early enough to avoid extensive rework.' },
          { text: 'Send a detailed response defending each original sentence and wait for the supervisor to explain why every change is necessary.', rating: 3, reason: 'It is reasonable to question unclear feedback, but defending every sentence before seeking the main communication issue is likely to slow the revision and make collaboration harder.' },
          { text: 'Accept every suggested change without asking questions so that the revision is returned quickly.', rating: 5, reason: 'This may improve the document and meet the deadline, but it leaves misunderstandings unresolved and gives you less learning for future work. Clarifying the uncertain comments would produce a more dependable revision.' }
        ],
        tip: 'Treat feedback as information about how the work is being understood. Ask specific questions and test your revised understanding.'
      },
      {
        id: 'jlr-learning-09', title: 'An unfamiliar analysis task',
        situation: 'You are asked to calculate a measure you have not used before. There is an approved worked example and a guidance document. The task is due tomorrow, and a colleague who knows the method is available for fifteen minutes later today. You have time to prepare before speaking to them.',
        actions: [
          { text: 'Read the guidance, try the worked example, and take a short list of specific uncertainties to the colleague before applying the method to the new data.', rating: 7, reason: 'This combines independent effort with focused support. You make good use of the colleague’s time while checking the parts most likely to lead to an incorrect result.' },
          { text: 'Copy the formulas from the example into the new file and submit the result if no spreadsheet error appears.', rating: 3, reason: 'A formula can run without being appropriate for the new data. Checking assumptions and understanding what the calculation means are necessary before relying on the output.' },
          { text: 'Ask the colleague to demonstrate the method on one part of your task, then explain it back and complete the rest yourself.', rating: 6, reason: 'This supports learning and checks understanding while preserving your responsibility for the work. Looking at the approved guidance first would make the short session even more efficient.' },
          { text: 'Spend the whole day trying to solve it alone and ask for help tomorrow only if you still cannot finish.', rating: 3, reason: 'Independent effort is useful, but this postpones a known opportunity for support until the deadline is close. It creates unnecessary risk without proving greater competence.' }
        ],
        tip: 'Prepare before asking for help, but ask while there is still time to use the answer. Knowing when to check is part of working independently.'
      },
      {
        id: 'jlr-quality-10', title: 'A mismatch before release',
        situation: 'While checking a non-production prototype document, you notice that one requirement refers to a different software version from the version used in the recorded test. You do not yet know whether the difference affects the result. The document is due to be reviewed for approval tomorrow; you do not have approval authority.',
        actions: [
          { text: 'Flag the mismatch to the document owner, record which requirement and test are affected, and ask for confirmation before the result is treated as evidence for approval.', rating: 7, reason: 'This keeps the uncertainty traceable and directs it to the person who can resolve it. It avoids assuming that the difference either invalidates the work or is harmless.' },
          { text: 'Change the version number in the requirement to match the test so the document is internally consistent.', rating: 1, reason: 'Changing the requirement without authority hides the mismatch and may misrepresent what was required or tested. Consistency of appearance is not evidence of technical validity.' },
          { text: 'Add a clearly visible open issue to the review pack and notify the owner so the reviewer can decide whether further testing is required.', rating: 6, reason: 'This makes the gap visible and preserves a decision trail. A prompt check with the owner may resolve it before the review, but the action responsibly prevents it being overlooked.' },
          { text: 'Raise the issue verbally at tomorrow’s review and leave the written document as it is for now.', rating: 5, reason: 'Raising the issue is appropriate, but waiting and relying only on a verbal comment risks losing time or the issue being missed. Written traceability and early notification would be stronger.' }
        ],
        tip: 'When evidence and requirements do not match, make the gap visible and seek an authorised decision. Do not correct the record simply to make it look tidy.'
      },
      {
        id: 'jlr-ownership-11', title: 'A useful script from a colleague',
        situation: 'A colleague offers you a script that could speed up a repetitive reporting task. They wrote it for a different dataset. You are responsible for checking the output, and the team has an approved test environment with sample data. The next report is due in two days.',
        actions: [
          { text: 'Ask what assumptions the script makes, test it on known sample results, and document any changes before relying on it for the report.', rating: 7, reason: 'This makes sensible use of existing work while checking whether it fits the new task. Known results allow you to test behaviour rather than merely confirm that the script runs.' },
          { text: 'Run it on the report data and accept the output because the colleague has used it successfully before.', rating: 3, reason: 'Success on another dataset does not establish correctness here. Differences in format or assumptions may produce plausible-looking but wrong results.' },
          { text: 'Ask the colleague to review a small trial with you, while retaining the original reporting method until the output is checked.', rating: 6, reason: 'This gets relevant support and preserves a dependable fallback. Recording the assumptions and tests would help you maintain and explain the process later.' },
          { text: 'Decline the script and complete this report manually, explaining that you would like time to assess the tool for a later reporting cycle.', rating: 5, reason: 'This can be a reasonable cautious choice and communicates a future improvement path. With two days and an approved test environment available, however, a proportionate trial could also be worthwhile.' }
        ],
        tip: 'Reusing work is valuable when you understand and verify the assumptions. Ownership of an output includes checking a tool you did not write.'
      },
      {
        id: 'jlr-handover-12', title: 'An incomplete handover',
        situation: 'Your placement rotation ends today. A colleague will take over a small improvement project tomorrow. Most work is complete, but one supplier answer is still outstanding and could change the recommended option. The shared project folder contains the data, but the status of that question is only in your email.',
        actions: [
          { text: 'Prepare a short handover showing completed work, the open supplier question, its possible impact, and the next action, then confirm who will follow up.', rating: 7, reason: 'This gives the next person the context needed to act and assigns ownership of the unresolved dependency. It preserves the distinction between a recommendation and a confirmed decision.' },
          { text: 'Forward the full email chain and the folder link to the colleague without highlighting what remains unresolved.', rating: 5, reason: 'The information is transferred, which is useful, but the colleague has to reconstruct the status and may miss the dependency. A short summary would greatly improve the handover.' },
          { text: 'Ask for a brief handover conversation, walk through the open question, and add a written note to the project folder afterwards.', rating: 6, reason: 'The discussion supports understanding and the written note provides continuity. Explicitly agreeing the follow-up owner would make the handover more complete.' },
          { text: 'Present the recommended option as final so the new colleague can start quickly, and forward the supplier answer if it changes anything later.', rating: 3, reason: 'This makes the status look more certain than it is and may lead the colleague to act on an unresolved assumption. Clear uncertainty is more useful than a falsely complete handover.' }
        ],
        tip: 'A good handover communicates decisions, open questions and the next owner. Access to files alone is not the same as shared understanding.'
      }
    ],
    reflection: [
      { text: 'I usually make a plan before starting a task with several steps.', dimension: 'Planning' },
      { text: 'I am comfortable explaining my reasoning when someone questions my approach.', dimension: 'Communication' },
      { text: 'I enjoy learning a method that I have not used before.', dimension: 'Learning' },
      { text: 'I prefer to check small details before sharing my work.', dimension: 'Attention to detail' },
      { text: 'I find it easy to start a conversation with a new group member.', dimension: 'Social confidence' },
      { text: 'I often look for a simpler way to complete a repeated task.', dimension: 'Improvement' },
      { text: 'I like having clear instructions before beginning unfamiliar work.', dimension: 'Structure preference' },
      { text: 'I can change my plan when new information makes the original plan less useful.', dimension: 'Adaptability' },
      { text: 'I notice when someone has not had a chance to contribute to a discussion.', dimension: 'Team awareness' },
      { text: 'I enjoy comparing several possible solutions before choosing one.', dimension: 'Exploration' },
      { text: 'I am willing to ask a specific question when I do not understand something.', dimension: 'Seeking support' },
      { text: 'I like to finish one task before moving on to another.', dimension: 'Working rhythm' },
      { text: 'I feel comfortable presenting work that is still a draft so others can comment.', dimension: 'Early collaboration' },
      { text: 'I tend to think through possible difficulties before committing to a plan.', dimension: 'Anticipation' },
      { text: 'I find it satisfying to help another person understand a difficult idea.', dimension: 'Supporting others' },
      { text: 'I prefer to make decisions after examining the available evidence.', dimension: 'Evidence preference' },
      { text: 'I can stay focused when a task involves repeating a familiar process.', dimension: 'Sustained attention' },
      { text: 'I often volunteer to coordinate a group task.', dimension: 'Coordination' },
      { text: 'I like opportunities to try a different role within a team.', dimension: 'Variety preference' },
      { text: 'I usually tell people early when a commitment may need to change.', dimension: 'Expectation management' },
      { text: 'I value time to think on my own before a group discussion.', dimension: 'Reflection preference' },
      { text: 'I feel motivated when I can see how my work helps the end user.', dimension: 'Purpose' },
      { text: 'I am comfortable giving constructive feedback to a peer.', dimension: 'Feedback' },
      { text: 'I like reviewing the outcome of a task to decide what I would do differently next time.', dimension: 'Self-review' }
    ]
  };
}());

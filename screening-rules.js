// Additional, transparent reading checks. References to claims are not findings of error.
export const SCREENING_VERSION = '2026-12-05.1';
export const EXTRA_FACTS = {
  disclosure:/\b(?:fail(?:ed|ure) to (?:disclose|produce|provide) (?:the )?(?:exculpatory |impeachment |material |favorable )?(?:evidence|statement|report|agreement)|(?:exculpatory|impeachment|favorable) evidence (?:was |had been )?(?:suppressed|withheld)|suppressed (?:exculpatory|impeachment|favorable) evidence)\b/gi,
  representation:/\b(?:counsel|attorney|lawyer) (?:did not|failed to) (?:adequately |properly )?(?:investigate|interview|call|object|file|present|consult|advise)\b/gi,
  witness:/\b(?:recanted|recantation|(?:false|perjured) testimony|undisclosed (?:plea |cooperation |leniency )?agreement|promise of (?:leniency|immunity))\b/gi,
};
export const REFERENCES = {
  disclosure:/\b(?:(?:Brady|Giglio) (?:claim|violation|issue|material)|discovery violation|suppression of (?:exculpatory|impeachment|favorable) evidence)\b/gi,
  procedure:/\b(?:denial of (?:the )?right to counsel|denial of due process|due process violation|improper jury instruction|confrontation clause|Crawford (?:claim|violation))\b/gi,
  representation:/\b(?:ineffective assistance of (?:trial |appellate |defen[cs]e )?counsel|ineffective assistance claim|Strickland (?:claim|test|standard|prejudice))\b/gi,
  witness:/\b(?:(?:unreliable|suggestive) identification|eyewitness misidentification|witness recantation|Giglio (?:claim|violation)|Napue (?:claim|violation))\b/gi,
};
export const TOPICS = [
  {id:'prosecution',category:'Prosecution',title:'The prosecution’s conduct needs context',referenceTitle:'Prosecutorial misconduct is discussed',referencePattern:/\b(?:prosecutorial misconduct|prosecutor(?:ial)? (?:vouching|misconduct)|improper vouching|knowing use of false testimony|Napue (?:claim|violation))\b/gi,pattern:/\b(?:prosecutor (?:knowingly )?(?:presented|used) false testimony|prosecution (?:knowingly )?withheld evidence)\b/gi,question:'Who made the allegation, what conduct is described, and how did the court rule? Ask counsel to assess the complete record, preservation, materiality, and prejudice.',missing:'Complete transcript, exhibits, objections, rulings, and witness agreements'},
  {id:'search',category:'Search & questioning',title:'A search or questioning concern is mentioned',referenceTitle:'Search or questioning rights are discussed',referencePattern:/\b(?:(?:unlawful|illegal|unreasonable|warrantless) (?:search|seizure)|Miranda (?:claim|violation|warning|warnings|rights)|involuntary confession|coerced confession)\b/gi,pattern:/\b(?:questioning continued after (?:a |the )?request for (?:a lawyer|counsel)|no (?:Miranda )?warnings were given|confession was coerced)\b/gi,question:'Confirm custody, questioning, warrants, consent, warnings, waiver, and the suppression ruling. Exceptions and procedural rules may affect the analysis.',missing:'Search warrant and affidavit, interview recording, waiver forms, suppression motion, and ruling'},
  {id:'jury',category:'Jury selection',title:'A jury-selection concern is mentioned',referenceTitle:'A jury-selection claim is discussed',referencePattern:/\b(?:Batson (?:claim|challenge|violation|objection)|racially discriminatory jury selection|race-based peremptory (?:strike|challenge)s?)\b/gi,question:'Read the jury-selection record, stated reasons, comparisons, objections, and ruling with counsel. A named Batson challenge alone does not establish discrimination.',missing:'Voir dire transcript, juror questionnaires, strike record, objections, and ruling'},
  {id:'plea',category:'Plea',title:'A plea concern is mentioned',referenceTitle:'The validity of a plea is discussed',referencePattern:/\b(?:involuntary (?:guilty )?plea|(?:unknowing|unintelligent) (?:guilty )?plea|plea was not (?:knowing|voluntary)|breach(?:ed)? (?:of )?(?:the |a )?plea agreement|Boykin (?:claim|violation))\b/gi,question:'Compare the plea colloquy, agreement, advice, and court findings. Ask counsel what was understood and whether promised terms were fulfilled.',missing:'Plea transcript, signed agreement, advice records, and sentencing record'},
  {id:'speedy',category:'Trial timing',title:'A trial-delay concern is mentioned',referenceTitle:'A speedy-trial claim is discussed',referencePattern:/\b(?:speedy[- ]trial (?:claim|violation|right|rights)|Speedy Trial Act|Barker (?:claim|factors|test))\b/gi,question:'Verify the chronology, delay reasons, objections, exclusions, prejudice, and governing law. This scanner does not compute speedy-trial or filing deadlines.',missing:'Docket, custody records, continuance orders, objections, and the court’s timing analysis'},
  {id:'sentence',category:'Sentence',title:'A sentencing concern is mentioned',referenceTitle:'A sentencing error is discussed',referencePattern:/\b(?:illegal sentence|sentencing error|incorrect (?:sentencing )?guidelines|miscalculated (?:the )?(?:guidelines|criminal history|sentence)|sentence exceed(?:s|ed) (?:the )?statutory maximum)\b/gi,question:'Compare the judgment, transcript, offense statute, applicable law version, and calculations. Federal and state correction procedures differ.',missing:'Judgment, sentencing transcript, presentence report, calculation worksheet, and statute'},
].map(rule=>({...rule,priority:'Follow up',explanation:'This wording identifies a topic to investigate. It does not establish an error, misconduct, or entitlement to relief.'}));

// Offset mapping preserves the verbatim source even when a PDF splits a word or phrase.
export function searchableText(source) {
  const text=String(source||''),chars=[],offsets=[],wrapPattern=/-[ \t]*\r?\n[ \t]*(?=[a-z])/y;
  for(let i=0;i<text.length;i++) {
    const ch=text[i];if(ch==='\u00ad')continue;
    if(ch==='-'&&/[A-Za-z]/.test(text[i-1]||'')) {
      wrapPattern.lastIndex=i;const wrap=wrapPattern.exec(text);
      if(wrap){i+=wrap[0].length-1;continue;}
    }
    for(const letter of ch.normalize('NFKC').replace(/[’‘]/g,"'")) {
      if(/\s/.test(letter)){if(chars.at(-1)===' ')continue;chars.push(' ');}else chars.push(letter);
      offsets.push(i);
    }
  }
  return {text:chars.join(''),offsets};
}

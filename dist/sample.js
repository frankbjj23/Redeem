const makeDoc=(id,name,type,date,texts)=>({id,name,type,date,sample:true,status:'ready',locationType:'page',pages:texts.map((text,i)=>({number:i+1,text})),size:0});
export const SAMPLE_CASE={name:'Marcus Bennett',number:'CR-2022-01487',jurisdiction:'Illinois · State court',stage:'Post-conviction review',relationship:'Sister',owner:'Jordan Bennett',sample:true};
export const SAMPLE_DOCUMENTS=[
  makeDoc('discovery','Discovery disclosure log.pdf','Discovery','2022-08-12',[
    'FICTIONAL DEMONSTRATION RECORD\nState v. Marcus Bennett\nDiscovery disclosure log\nThe items recorded here include an incident report dated June 3, a laboratory summary dated June 17, and a property inventory. This sample is intentionally incomplete and is not an actual court record.',
    'FICTIONAL DEMONSTRATION RECORD\nDisclosure entries\nIncident report: delivered June 10. Laboratory summary: delivered June 22. Property inventory: delivered June 10. A witness interview dated June 4 is not listed in this log. The log was last updated August 12. Whether this log is complete is unknown.',
    'FICTIONAL DEMONSTRATION RECORD\nLog notes\nNo defense receipt acknowledgment is included. Supplementary disclosures may exist outside this sample. Obtain the complete log and proof of service before evaluating any disclosure claim.'
  ]),
  makeDoc('witness','Witness interview — June 4.pdf','Witness statement','2022-06-04',[
    'FICTIONAL DEMONSTRATION RECORD\nInterview of witness A\nI saw a person in a blue jacket near the entrance at about 9:15 PM. The area was dimly lit. I could not identify the suspect. I did not recognize the person’s face.',
    'FICTIONAL DEMONSTRATION RECORD\nInterview continuation\nThe interviewer recorded that the witness observed the entrance for less than a minute. A separate photo-array procedure is mentioned, but its form is not included in this sample.',
    'FICTIONAL DEMONSTRATION RECORD\nInterview closing\nThis is a fictional excerpt. The witness was asked to contact the investigator if further details came to mind. No recording, signed original, or photo-array form accompanies this demonstration.'
  ]),
  makeDoc('trial','Trial transcript — excerpts.pdf','Transcript','2022-09-19',[
    'FICTIONAL DEMONSTRATION RECORD\nTrial excerpt\nWitness A: I believe the defendant was the person I saw.\nDefense counsel: You were some distance from the entrance?\nWitness A: Yes.\nThe complete direct examination and cross-examination are not included.',
    'FICTIONAL DEMONSTRATION RECORD\nTrial excerpt — discovery discussion\nDefense counsel: We first received the interview statement during trial. We need time to review it.\nCourt: The parties should identify the relevant disclosure entries.\nThe court’s final ruling and any recess or continuance are not included in this excerpt.',
    'FICTIONAL DEMONSTRATION RECORD\nTrial excerpt — witness B\nWitness B: I was promised a reduced sentence in my separate case if I cooperated.\nThe excerpt does not establish whether an agreement was disclosed, how the witness was cross-examined, or what the jury was told.'
  ]),
  makeDoc('hearing','Pretrial hearing — excerpts.pdf','Transcript','2022-08-23',[
    'FICTIONAL DEMONSTRATION RECORD\nPretrial hearing excerpt\nA disputed interview is discussed. The state contends that the interview was voluntary. Defense counsel requests the complete recording and a record of any request for counsel.',
    'FICTIONAL DEMONSTRATION RECORD\nPretrial hearing excerpt\nDefense counsel: The interview continued without defense counsel present, according to the report. We seek the recording and a ruling on admissibility.\nThis passage does not establish whether counsel was required, whether a waiver occurred, or whether an exception applied.',
    'FICTIONAL DEMONSTRATION RECORD\nPretrial hearing closing excerpt\nCourt: The parties may submit the relevant recording and written briefing.\nThe signed order and later transcript are absent from this fictional record.'
  ]),
  makeDoc('judgment','Judgment and sentence.pdf','Court order','2022-10-14',[
    'FICTIONAL DEMONSTRATION RECORD\nJudgment summary\nThe fictional jury returned a guilty verdict on September 20, 2022. This demonstration does not describe a real person, prosecution, or conviction.',
    'FICTIONAL DEMONSTRATION RECORD\nSentencing excerpt\nA sentencing hearing took place on October 14, 2022. The complete sentencing transcript and the applicable statutory provisions are not included.',
    'FICTIONAL DEMONSTRATION RECORD\nNotice\nNo appeal notice, service proof, post-trial motion, or appellate mandate is included. Do not calculate any filing deadline from this fictional document.'
  ]),
  makeDoc('docket','Court docket — selected entries.pdf','Docket','2022-10-14',[
    'FICTIONAL DEMONSTRATION RECORD\nSelected docket entries\nJune 3, 2022: Arrest recorded. June 6, 2022: Initial appearance recorded. The timing and circumstances of detention are not supplied.',
    'FICTIONAL DEMONSTRATION RECORD\nSelected docket entries\nAugust 23, 2022: Pretrial hearing. September 19, 2022: Trial begins. September 20, 2022: Verdict recorded. Only selected entries are reproduced.',
    'FICTIONAL DEMONSTRATION RECORD\nSelected docket entries\nOctober 14, 2022: Judgment and sentence entered. This sample omits subsequent entries and does not establish the current procedural posture or any deadline.'
  ]),
];
export const SAMPLE_FLAGS=[
 {id:'sample-disclosure',title:'Witness statement may have been disclosed late',category:'Disclosure',priority:'Review first',status:'Unreviewed',sample:true,note:'',explanation:'The trial excerpt says the defense first received a witness statement during trial. The selected disclosure log does not list that statement. Together, these records warrant a closer look at disclosure timing; they do not establish a Brady violation.',question:'When did the defense receive the June 4 statement? Ask counsel to compare complete disclosure records, the ruling, any continuance, and potential prejudice.',missing:'Complete disclosure log, proof of delivery, and the court’s discovery ruling',citations:[{docId:'trial',page:2,quote:'Defense counsel: We first received the interview statement during trial. We need time to review it.'},{docId:'discovery',page:2,quote:'A witness interview dated June 4 is not listed in this log. The log was last updated August 12.'}]},
 {id:'sample-witness',title:'A witness’s identification changed',category:'Witness evidence',priority:'Review first',status:'Unreviewed',sample:true,note:'',explanation:'The early interview says the witness could not identify the suspect, while the trial excerpt includes an identification. The records do not explain the change or show the complete cross-examination.',question:'Was the earlier statement disclosed and used at trial? Request the original interview, any photo-array materials, and the complete testimony.',missing:'Original interview recording, photo-array form, and full witness testimony',citations:[{docId:'witness',page:1,quote:'The area was dimly lit. I could not identify the suspect. I did not recognize the person’s face.'},{docId:'trial',page:1,quote:'Witness A: I believe the defendant was the person I saw.'}]},
 {id:'sample-incentive',title:'A cooperation benefit needs verification',category:'Witness evidence',priority:'Follow up',status:'Unreviewed',sample:true,note:'',explanation:'Witness B mentions a promised sentence reduction. The available excerpt does not show whether the benefit was disclosed or explored before the jury. A benefit alone does not establish misconduct.',question:'Obtain the cooperation agreement and disclosure record. Ask a legal reviewer whether the defense and jury received the relevant information.',missing:'Cooperation agreement, disclosure records, and complete cross-examination',citations:[{docId:'trial',page:3,quote:'Witness B: I was promised a reduced sentence in my separate case if I cooperated.'}]},
 {id:'sample-procedure',title:'The interview ruling is missing from the record',category:'Procedure',priority:'Follow up',status:'Unreviewed',sample:true,note:'',explanation:'A pretrial excerpt raises a question about an interview without counsel. The sample does not include the recording, waiver information, or final ruling, so the legal significance is unresolved.',question:'Request the signed suppression order, interview recording, and any waiver. Ask counsel to determine the applicable protections and exceptions.',missing:'Signed suppression order, interview recording, and any waiver',citations:[{docId:'hearing',page:2,quote:'Defense counsel: The interview continued without defense counsel present, according to the report. We seek the recording and a ruling on admissibility.'},{docId:'hearing',page:3,quote:'Court: The parties may submit the relevant recording and written briefing.'}]},
];
export const TIMELINE=[
 {date:'Jun 3, 2022',title:'Arrest recorded',detail:'Selected docket entry',docId:'docket',page:1},
 {date:'Jun 4, 2022',title:'Witness interview',detail:'Initial account recorded',docId:'witness',page:1},
 {date:'Aug 12, 2022',title:'Disclosure log updated',detail:'Selected disclosure entries',docId:'discovery',page:2},
 {date:'Aug 23, 2022',title:'Pretrial hearing',detail:'Interview admissibility discussed',docId:'hearing',page:2},
 {date:'Sep 19, 2022',title:'Trial begins',detail:'Witness statement discussed at trial',docId:'trial',page:2},
 {date:'Oct 14, 2022',title:'Judgment entered',detail:'Judgment and sentence',docId:'judgment',page:1},
];

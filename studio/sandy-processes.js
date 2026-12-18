// How things get done at Sandy Sports, step by step, and who can act at each step.
// "who" is either an access group from studio/sandy-access.js (so the offices shown always
// match what the site enforces) or one of the people and helpers below.
export const ACTORS=Object.freeze({
 public:{label:'Anyone',kind:'member'},
 member:{label:'Member',kind:'member'},
 guardian:{label:'Guardian',kind:'member'},
 filmMember:{label:'Film Club member',kind:'member'},
 kitOwner:{label:'Kit owner',kind:'member'},
 nominee:{label:'Person standing for office',kind:'member'},
 committee:{label:'The committee, by resolution',kind:'officer'},
 webmaster:{label:'Webmaster (the founder, during the proposal stage)',kind:'officer'},
 surveyReaders:{label:'Webmaster or Secretary',kind:'officer'},
 volunteer:{label:'Volunteer helper',kind:'member'},
 site:{label:'The site does it',kind:'auto'},
 sponsor:{label:'Sponsor, by private link',kind:'outside'},
 staff:{label:'Staff member',kind:'member'},
 clubManager:{label:'Club manager',kind:'member'},
 eventsManager:{label:'Events and entertainment manager',kind:'member'},
 dutyManager:{label:'Duty manager on the day',kind:'member'},
 payroll:{label:'Payroll software (reports to the ATO)',kind:'outside'},
 provider:{label:'Ready SET Co-op (Ready Sustainable Employment and Training Cooperative), if the club brings it in',kind:'outside'},
 hirer:{label:'Person hiring the club',kind:'outside'},
 steward:{label:'Partner steward',kind:'outside'}
});
// My Membership tabs, in the order they appear (a test checks this against member-home.html).
export const MEMBER_TABS=Object.freeze([
 ['home','My Clubhouse','Your home page in the club'],['work','My work','Club staff: shifts, hours and the duty log'],['profile','My profile','Picture, badges and email notifications'],['directory','Members','Directory and connections'],
 ['calendar','Calendar & events','RSVPs and a calendar file for your phone'],['volunteer','Helping out','Ways to help and your offers'],['film','Film club','Join by lane, kit shelf, send in a story'],
 ['notices','Notices & newsletters','New notices, events, RSVPs and the meeting archive'],['family','My family','Children and their permissions'],['privacy','My privacy & data','What we keep and your choices']]);
export const WORKFLOWS=Object.freeze([
 {key:'joining',title:'Joining and the blue tick',steps:[['Join free online','public'],['Picture and profile','member'],['Shows on the Applications desk','site'],['Welcome and member pack','memberRecords'],['ID sighted in person: blue tick','officers'],['Badges earned by taking part','site']]},
 {key:'notice',title:'Member notice',steps:[['Write it and pick who it reaches','memberRecords'],['Reach preview and the 2-a-week guide','site'],['Publish, pin if needed','memberRecords'],['New badge, emails batched by each member’s choice','site'],['Read it, RSVP','member']]},
 {key:'event',title:'Event',steps:[['Plan, run sheet, helpers','officers'],['Publish to the calendar, public if chosen','memberRecords'],['RSVP, add to own calendar','member'],['Changed or cancelled: going members told at once','site'],['Debrief and results','officers'],['Results shared once names are agreed','officers']]},
 {key:'story',title:'Island news story',steps:[['Film it, send it with the consent tick','filmMember'],['Waiting on the news desk','officers'],['Publish, or decline with a note','memberRecords'],['Maker told, story on Island news','site'],['Copy to the Screen Media Network','memberRecords'],['Network steward reviews','steward']]},
 {key:'broadcast',title:'Live broadcast',steps:[['Schedule: time, stream link, crew','memberRecords'],['Copy for the Straddie Noticeboard','memberRecords'],['Steward puts it on island screens','steward'],['Go live','memberRecords'],['Red “Live now” bar across the site','site'],['End, add the replay link','memberRecords']]},
 {key:'kit',title:'Kit loan',steps:[['Join the Film Club, list kit','member'],['Lend it, or bring it along','kitOwner'],['Ask for dates','filmMember'],['Yes, or not this time','kitOwner'],['Both told','site'],['Back, marked returned','kitOwner']]},
 {key:'sponsor',title:'Sponsor',steps:[['Conversation noted','officers'],['Agree tier and benefits, issue a private link','memberRecords'],['Sends logo, blurb and products','sponsor'],['Approve what shows','memberRecords'],['On the Sponsors page and in the store','site']]},
 {key:'meetings',title:'Meetings and AGM',steps:[['Agenda','secretariat'],['Meeting recorded on video and audio: attendance, outcomes','secretariat'],['Draft and approve minutes; recording and minutes archived','secretariat'],['Follow-up jobs land on to-do lists','site'],['Jobs done and ticked off','officers'],['AGM date sets the run-up jobs','secretariat']]},
 {key:'recording',title:'Recording and archiving meetings (rule 4B)',steps:[['Consent given when standing for office','nominee'],['Notice of meeting says it is recorded','secretariat'],['Video and audio recorded from opening to close, without pauses','secretariat'],['Recording, transcript and minutes added to the archive','secretariat'],['Every member can watch the archive; general meetings streamed live to members','member'],['Public meetings streamed live to the public, replay kept on Island news','memberRecords'],['Kept permanently, unedited and undeleted','site']]},
 {key:'newsletter',title:'Monthly newsletter',steps:[['Write the issue (the only place for ads)','secretariat'],['Audience: all who agreed, or visitors only','secretariat'],['Email queue, then Message delivery','secretariat'],['Unsubscribe honoured','site']]},
 {key:'store',title:'Store',steps:[['Products, prices, stock, discount codes','money'],['Order','member'],['Orders and reports','memberRecords'],['Finance records','money']]},
 {key:'safeguarding',title:'Children and safeguarding',steps:[['Register a child, set permissions','guardian'],['Ages and permissions checked','safeguarding'],['Participation and safety checks','safeguarding'],['Safety library kept current','safeguarding']]},
 {key:'hiring',title:'Taking someone on',steps:[['The club could employ its own people, or hand it to Ready SET Co-op, the proposed island employment and training co-op; a future committee decides','committee'],['Ready SET Co-op could pre-vet, train and employ the people it places','provider'],['Joins as a member (free)','public'],['Added to staff: who employs them, job, award, pay rate, payroll ID','people'],['Tax file number, bank and super set up in the payroll software, not on this site','payroll'],['Blue card, RSA, food safety, first aid sighted: kind and expiry only','clubManager'],['Shows up in their My work tab','site']]},
 {key:'roster',title:'Roster',steps:[['Build two weeks of shifts, function shifts linked to the booking','clubManager'],['Site checks: duty manager, RSA on the bar, blue cards for coaches, food safety, first aid','site'],['Publish: everyone rostered is told','clubManager'],['Hand up for an open shift','staff'],['Give the shift','eventsManager'],['Changes and cancellations: the person is told straight away','site']]},
 {key:'duty',title:'Duty manager’s day',steps:[['Open up: site, first aid, bar, kitchen, kids sessions, cash float','dutyManager'],['Notes, and anything that went wrong','dutyManager'],['Close up: cash-up, bar locked, kitchen clean, site locked','dutyManager'],['Handover note, then close the day','dutyManager'],['Managers told; the next duty manager sees the handover','site']]},
 {key:'pay',title:'Hours to pay day',steps:[['Enter hours after each shift','staff'],['Approve, or ask them to check','clubManager'],['Corrections keep the earlier values','site'],['Approved hours exported for the pay period: club payroll, or Ready SET Co-op’s file if it’s been brought in','clubManager'],['Ready SET Co-op, if it’s been brought in, pays the people it places and invoices the club','provider'],['Award rates, tax, super, STP report, pay slips within one working day','payroll'],['Super in each fund within 7 business days of payday','payroll'],['Time and wage records kept 7 years','site']]},
 {key:'booking',title:'Venue hire and functions',steps:[['Enquiry on the Hire the club page: date, people, food, drinks, music','hirer'],['Shows on the Bookings tile with a suggested quote and any clashes','site'],['Hold the date, send the quote','eventsManager'],['Confirm (blocked if it clashes)','eventsManager'],['Invoice and deposit, nothing paid on the site','money'],['Shifts for bar, kitchen and a function supervisor added to the roster','eventsManager'],['On the night: duty manager in charge, run sheet on everyone’s Today tile','dutyManager'],['Marked as done','eventsManager']]},
 {key:'sessions',title:'Sandy Sports Sessions (pop-up beach sessions)',steps:[['Check the 3-day outlook: weather, sea, tides, sunset','webmaster'],['Mark times you could help, or offer a session','volunteer'],['Post one or more shifts: morning, midday, afternoon','webmaster'],['One notice and calendar entry for members','site'],['Members RSVP to play, volunteers sign up to help','member'],['Changed or called off: going members and helpers told at once','site'],['On the public Sessions page and home page, once switched on','site']]},
 {key:'outreach',title:'Session posts and outreach',steps:[['Pick a posted session in the Post builder','webmaster'],['Facts filled in: forecast, sunset, low tide, holidays, getting there','site'],['Copy for every channel; missing details hold Copy back','site'],['Post it on the club’s channels','webmaster'],['Outreach builder: pick a saved contact, email ready to send','webmaster'],['Last-sent date kept for each contact','site']]},
 {key:'survey',title:'Sports interest survey',steps:[['Pick casual, training or compete for any of the 20 sports, and rank them','public'],['Suggest other sports and non-sport fitness activities','public'],['Anti-spam check; no names or emails kept','site'],['Tallies by sport and goal','surveyReaders'],['Download the answers as a spreadsheet','surveyReaders']]},
 {key:'access',title:'Officer access',steps:[['Committee resolution','committee'],['Reserve the account, send a one-time invite','accounts'],['Signs in and sees their desks','officers'],['Handover when the office changes','officers'],['Changing who can do what: a resolution, then Schedule 1','committee']]}
]);

# Compensation estimator: scope and method

This is a conditional base-component planning tool, not an eligibility system or an award prediction. An overturned conviction alone does not satisfy every compensation statute. The government responsible for the conviction controls the selected profile; a prison’s physical location is informational only.

## Rule snapshot: 2026-12-02

20 automatic profiles are loaded (federal, District of Columbia, and 18 states). All 50 states plus D.C. are selectable. Other profiles return a day count and review-needed status, never a fabricated $0 entitlement or an imported federal rate. Coverage is intentionally explicit; this is not a complete nationwide legal opinion.

Some codified texts are accessed through nonofficial mirrors; each profile identifies its source and version. Source retrieval is not attorney validation. Before a real claim, verify subsequent amendments, effective dates, program rules, eligibility, timing, and offsets.

## Dates and calculation

- Dates are validated and counted in UTC, independent of daylight-saving changes. Start dates are included; end dates are excluded unless the user elects to include the end day.
- Arrest date is informational until explicitly used as custody start. Missouri requires a conviction date, Mississippi an indictment date, and Michigan a state-prison start date for the loaded profile; an earlier custody start is rejected. This does not exhaust all custody eligibility restrictions.
- Excluded periods use inclusive starts and exclusive ends. Overlapping periods are unioned so no date is subtracted twice.
- Daily statutes multiply the selected day count by the cited daily amount.
- Idaho expressly uses a 365-day year. Michigan and Rhode Island use annual amounts for complete anniversary years and 1/365 for partial segments. Other annual profiles use an illustrative custody-anniversary proration with the actual 365 or 366 days in that year. Where the law does not prescribe a daily rule, the daily equivalent is an assumption for planning, not a legal rate.
- Full-precision daily shares accumulate before final cent rounding. CSV rows retain six decimals for daily components and two decimals for running totals.
- A modeled overall cap limits the base calculation. Shared caps, offsets, or additional components may change what is actually recoverable.
- Oregon’s loaded rate only applies to petitions filed July 1, 2026 through June 30, 2027. An unsupported filing date is rejected instead of using an expired or future rate.
- The higher federal rate applies to the plaintiff classification in 28 U.S.C. § 2513(e), not a guessed number of days on death row. Idaho’s separate alternative must also be confirmed by counsel.

## What the dollar result excludes

Unless specifically stated, the result is the gross incarceration base component only. It does not combine federal and state remedies or add civil-rights damages, life annuities, supervision compensation, services, lost wages, fees, interest, taxes, prior payments, or offsets. Louisiana’s additional $80,000 component and possible lump-sum election are disclosed but not added to the incarceration base. Florida and North Carolina have caps shared with specified additional components. None of these base-only totals should be called the total value of a case.

## Jurisdiction coverage

| Jurisdiction | Calculation coverage | Source / version |
| --- | --- | --- |
| Federal | Annual ceiling; anniversary | [28 U.S.C. §§ 1495 and 2513(e)](https://uscode.house.gov/us/usc/t28/s2513/) — Current U.S. Code retrieved December 2, 2026 |
| Alabama | Annual base; anniversary | [Ala. Code § 29-2-159](https://law.justia.com/codes/alabama/title-29/chapter-2/article-9/section-29-2-159/) — 2025 codified text, nonofficial mirror |
| Alaska | Formula not loaded; no automatic dollars | Current source validation needed — Not a determination that the state has no compensation law |
| Arizona | Formula not loaded; no automatic dollars | Current source validation needed — Not a determination that the state has no compensation law |
| Arkansas | Formula not loaded; no automatic dollars | Current source validation needed — Not a determination that the state has no compensation law |
| California | Daily base | [Cal. Penal Code § 4904 / CalVCB erroneous conviction program](https://victims.ca.gov/legal/pc4900/) — CalVCB current guidance retrieved December 2, 2026 |
| Colorado | Formula not loaded; no automatic dollars | Current source validation needed — Not a determination that the state has no compensation law |
| Connecticut | Formula not loaded; no automatic dollars | Current source validation needed — Not a determination that the state has no compensation law |
| Delaware | Formula not loaded; no automatic dollars | Current source validation needed — Not a determination that the state has no compensation law |
| District of Columbia | Annual base; anniversary | [D.C. Code § 2-423.02(a)(1)(A)](https://code.dccouncil.gov/us/dc/council/code/sections/2-423.02) — Current D.C. Law Library text |
| Florida | Annual base; anniversary | [Fla. Stat. § 961.06(1)](https://flsenate.gov/Laws/Statutes/2026/Chapter961/All) — 2026 Florida Statutes |
| Georgia | Legal review; no automatic dollars | [O.C.G.A. § 17-22-7 / OSAH program](https://osah.ga.gov/wrongful-conviction-compensation-copy/) — Source-specific legal review required |
| Hawaii | Annual base; anniversary | [HRS § 661B-3(c)](https://data.capitol.hawaii.gov/hrscurrent/Vol13_Ch0601-0676/HRS0661B/HRS_0661B-0003.htm) — Current HRS publication |
| Idaho | Annual base; days365 | [Idaho Code § 6-3503](https://law.justia.com/codes/idaho/title-6/chapter-35/section-6-3503/) — 2025 codified text, nonofficial mirror |
| Illinois | Legal review; no automatic dollars | [705 ILCS 505/8(c)](https://www.ilga.gov/Documents/legislation/ilcs/documents/070505050K8.htm) — Source-specific legal review required |
| Indiana | Formula not loaded; no automatic dollars | Current source validation needed — Not a determination that the state has no compensation law |
| Iowa | Daily base | [Iowa Code § 663A.1(6)(b)](https://www.legis.iowa.gov/docs/code/663A.1.pdf) — Current official Iowa Code PDF |
| Kansas | Annual base; anniversary | [K.S.A. § 60-5004(e)](https://kslegislature.gov/b2025_26/laws/060_000_0000_chapter/060_050_0000_article/060_050_0004_section/060_050_0004_k/) — 2026 Kansas Statutes |
| Kentucky | Formula not loaded; no automatic dollars | Current source validation needed — Not a determination that the state has no compensation law |
| Louisiana | Annual base; anniversary | [La. R.S. § 15:572.8(H)(2)(b)](https://www.legis.la.gov/legis/LawPrint.aspx?d=321005) — Current legislature text; post-July 1, 2022 base |
| Maine | Legal review; no automatic dollars | [14 M.R.S. § 8242](https://legislature.maine.gov/legis/statutes/14/title14sec8242.html) — Source-specific legal review required |
| Maryland | Formula not loaded; no automatic dollars | Current source validation needed — Not a determination that the state has no compensation law |
| Massachusetts | Legal review; no automatic dollars | [Mass. Gen. Laws ch. 258D, § 5](https://malegislature.gov/Laws/GeneralLaws/PartIII/TitleIV/Chapter258d/Section5) — Source-specific legal review required |
| Michigan | Annual base; anniversary-partial365 | [MCL § 691.1755(2)(a)](https://www.legislature.mi.gov/Home/RenderDoc?objectName=mcl-691-1755) — Current MCL publication retrieved December 2, 2026 |
| Minnesota | Annual minimum; anniversary | [Minn. Stat. § 611.365, subd. 2–3](https://www.revisor.mn.gov/statutes/2026/cite/611.365) — 2026 Minnesota Statutes |
| Mississippi | Annual base; anniversary | [Miss. Code § 11-44-7(2)(a)](https://law.justia.com/codes/mississippi/title-11/chapter-44/section-11-44-7/) — 2025 codified text, nonofficial mirror |
| Missouri | Daily ceiling | [Mo. Rev. Stat. § 650.058](https://revisor.mo.gov/main/OneSection.aspx?section=650.058) — Effective August 28, 2025 |
| Montana | Legal review; no automatic dollars | [Former MCA § 46-32-104](https://law.justia.com/codes/montana/title-46/chapter-32/part-1/section-46-32-104/) — Source-specific legal review required |
| Nebraska | Formula not loaded; no automatic dollars | Current source validation needed — Not a determination that the state has no compensation law |
| Nevada | Legal review; no automatic dollars | [NRS § 41.950](https://www.leg.state.nv.us/Nrs/NRS-041.html#NRS041Sec950) — Source-specific legal review required |
| New Hampshire | Formula not loaded; no automatic dollars | Current source validation needed — Not a determination that the state has no compensation law |
| New Jersey | Legal review; no automatic dollars | [N.J.S.A. § 52:4C-5](https://law.justia.com/codes/new-jersey/title-52/section-52-4c-5/) — Source-specific legal review required |
| New Mexico | Formula not loaded; no automatic dollars | Current source validation needed — Not a determination that the state has no compensation law |
| New York | Legal review; no automatic dollars | [N.Y. Court of Claims Act § 8-b](https://www.nysenate.gov/legislation/laws/CTC/8-B) — Source-specific legal review required |
| North Carolina | Annual base; anniversary | [N.C. Gen. Stat. § 148-84](https://www.ncleg.gov/EnactedLegislation/Statutes/HTML/BySection/Chapter_148/GS_148-84.html) — Current official statute |
| North Dakota | Formula not loaded; no automatic dollars | Current source validation needed — Not a determination that the state has no compensation law |
| Ohio | Formula not loaded; no automatic dollars | Current source validation needed — Not a determination that the state has no compensation law |
| Oklahoma | Formula not loaded; no automatic dollars | Current source validation needed — Not a determination that the state has no compensation law |
| Oregon | Annual base; anniversary | [ORS § 30.657 / OJD annual compensation table](https://www.courts.oregon.gov/Documents/Wrongful-Conviction-Compensation-Table.pdf) — Petitions filed July 1, 2026 through June 30, 2027 |
| Pennsylvania | Formula not loaded; no automatic dollars | Current source validation needed — Not a determination that the state has no compensation law |
| Rhode Island | Annual base; anniversary-partial365 | [R.I. Gen. Laws § 12-33-4](https://webserver.rilegislature.gov/Statutes/TITLE12/12-33/12-33-4.htm) — Current official statute |
| South Carolina | Formula not loaded; no automatic dollars | Current source validation needed — Not a determination that the state has no compensation law |
| South Dakota | Formula not loaded; no automatic dollars | Current source validation needed — Not a determination that the state has no compensation law |
| Tennessee | Formula not loaded; no automatic dollars | Current source validation needed — Not a determination that the state has no compensation law |
| Texas | Annual base; anniversary | [Tex. Civ. Prac. & Rem. Code § 103.052(a)(1)](https://tcss.legis.texas.gov/resources/CP/htm/CP.103.htm) — Current legislature text |
| Utah | Formula not loaded; no automatic dollars | Current source validation needed — Not a determination that the state has no compensation law |
| Vermont | Annual range; anniversary | [13 V.S.A. § 5574(b)](https://legislature.vermont.gov/statutes/section/13/182/05574) — Current official statute |
| Virginia | Formula not loaded; no automatic dollars | Current source validation needed — Not a determination that the state has no compensation law |
| Washington | Legal review; no automatic dollars | [RCW § 4.100.060](https://lawfilesext.leg.wa.gov/law/rcw/RCW%20%20%204%20%20TITLE/RCW%20%20%204%20.100%20%20CHAPTER/RCW%20%20%204%20.100%20.060.htm) — Source-specific legal review required |
| West Virginia | Formula not loaded; no automatic dollars | Current source validation needed — Not a determination that the state has no compensation law |
| Wisconsin | Annual ceiling; anniversary | [Wis. Stat. § 775.05(4)](https://law.justia.com/codes/wisconsin/chapter-775/section-775-05/) — 2025 codified text, nonofficial mirror |
| Wyoming | Formula not loaded; no automatic dollars | Current source validation needed — Not a determination that the state has no compensation law |

## Storage and exports

Only the input scenario, rule snapshot, calculation timestamp, and saved text report are persisted in the current tab’s session. The full daily ledger is generated in memory for CSV export. Editing inputs clears the visible result until recalculation; the saved packet retains the exact previous scenario and its assumptions. Starting a new case or clearing demo data removes the saved scenario. No dates or custody information are sent to a server or AI service.

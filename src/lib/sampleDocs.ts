export interface SampleDoc {
  id: string;
  title: string;
  practiceArea: string;
  summary: string;
  body: string;
}

export const SAMPLE_DOCS: SampleDoc[] = [
  {
    id: 'nda',
    title: 'Mutual Non-Disclosure Agreement',
    practiceArea: 'Non-Disclosure (NDA)',
    summary: 'A mutual NDA protecting confidential information exchanged between two businesses exploring a potential partnership.',
    body: `MUTUAL NON-DISCLOSURE AGREEMENT
===============================

This Mutual Non-Disclosure Agreement ("Agreement") is entered into as of ____________, 20__ (the "Effective Date"), by and between ______________________ ("Party A") and ______________________ ("Party B"), each a "Party" and collectively the "Parties."

1. PURPOSE
The Parties wish to explore a potential business relationship and may disclose confidential information to each other for that purpose.

2. DEFINITION OF CONFIDENTIAL INFORMATION
"Confidential Information" means any non-public information disclosed by one Party to the other, whether in written, oral, electronic, or other form, that is designated as confidential or that a reasonable person would understand to be confidential, including trade secrets, business plans, customer lists, financial data, source code, and product designs.

3. OBLIGATIONS
Each Party shall:
(a) hold the Confidential Information in strict confidence;
(b) use it solely for the purpose stated above;
(c) not disclose it to any third party without prior written consent;
(d) protect it with at least the same degree of care it uses for its own confidential information, and no less than reasonable care.

4. EXCLUSIONS
Confidential Information does not include information that: (a) is or becomes publicly known through no breach by the receiving Party; (b) was already known to the receiving Party without obligation of confidentiality; (c) is independently developed without use of the disclosing Party's information; or (d) is rightfully received from a third party without obligation.

5. TERM
The obligations under this Agreement shall survive for three (3) years from the date of disclosure.

6. RETURN OR DESTRUCTION
Upon written request, the receiving Party shall return or destroy all Confidential Information within thirty (30) days.

7. GOVERNING LAW
This Agreement shall be governed by the laws of ________________.

8. REMEDIES
The Parties acknowledge that monetary damages may be inadequate for a breach of this Agreement and that the disclosing Party may seek equitable relief, including injunctive relief, without posting a bond.

IN WITNESS WHEREOF, the Parties have executed this Agreement as of the Effective Date.

_____________________________          _____________________________
Party A                                  Party B

— END OF DOCUMENT —`,
  },
  {
    id: 'employment',
    title: 'Executive Employment Agreement',
    practiceArea: 'Employment Law',
    summary: 'An employment agreement for a senior executive including compensation, benefits, termination, and restrictive covenants.',
    body: `EXECUTIVE EMPLOYMENT AGREEMENT
==============================

This Executive Employment Agreement ("Agreement") is made as of ____________, 20__, by and between ______________________ ("Company") and ______________________ ("Executive").

1. POSITION AND DUTIES
The Company employs Executive in the position of ____________. Executive shall report to the Board of Directors and shall perform the duties customary for such position and as reasonably assigned.

2. TERM
The term of employment shall commence on ____________ and continue for twelve (12) months, thereafter renewable annually unless terminated.

3. COMPENSATION
(a) Base Salary: $__________ per year, payable in accordance with the Company's payroll practices.
(b) Annual Bonus: Up to ___% of base salary, based on achievement of performance targets set by the Board.
(c) Equity: Subject to Board approval, Executive shall be granted __________ shares subject to a four-year vesting schedule.

4. BENEFITS
Executive shall be entitled to participate in the Company's standard benefit plans, including health insurance, retirement, and paid time off, on the same terms as other similarly situated executives.

5. TERMINATION
(a) For Cause: The Company may terminate employment for cause (including material breach, misconduct, or negligence) with no further compensation.
(b) Without Cause: The Company may terminate without cause upon thirty (30) days' notice, and Executive shall receive severance equal to six (6) months' base salary, subject to a release of claims.
(c) Resignation: Executive may resign upon sixty (60) days' notice.

6. CONFIDENTIALITY AND IP
Executive agrees that all work product created during employment is work made for hire owned by the Company, and shall maintain the confidentiality of all proprietary information during and after employment.

7. NON-COMPETE
For twelve (12) months following termination, Executive shall not engage in a competing business within the relevant market, provided this shall not prohibit general employment not in direct competition.

8. GOVERNING LAW
This Agreement shall be governed by the laws of ________________.

IN WITNESS WHEREOF, the Parties have executed this Agreement.

_____________________________          _____________________________
Company                                  Executive

— END OF DOCUMENT —`,
  },
  {
    id: 'realestate',
    title: 'Commercial Lease Agreement',
    practiceArea: 'Real Estate',
    summary: 'A commercial lease for office premises covering rent, term, use, deposits, and maintenance obligations.',
    body: `COMMERCIAL LEASE AGREEMENT
==========================

This Commercial Lease Agreement ("Lease") is made as of ____________, 20__, by and between ______________________ ("Landlord") and ______________________ ("Tenant").

1. PREMISES
Landlord leases to Tenant the premises located at ______________________ (the "Premises"), comprising approximately _______ square feet.

2. TERM
The term of this Lease shall be _______ months, commencing on ____________ and ending on ____________.

3. RENT
Tenant shall pay monthly rent of $__________, due on the first day of each month, without demand. Rent shall be paid to Landlord at the address specified for notices.

4. SECURITY DEPOSIT
Tenant shall deposit with Landlord a security deposit of $__________ upon execution of this Lease, to be returned within thirty (30) days after lease termination, less any deductions for unpaid rent or damages beyond normal wear and tear.

5. USE
The Premises shall be used solely for ____________ purposes and for no other purpose without Landlord's prior written consent.

6. MAINTENANCE AND REPAIRS
(a) Landlord shall maintain the structural components, roof, and common areas.
(b) Tenant shall maintain the interior in good condition and promptly repair any damage caused by Tenant or its invitees.

7. ALTERATIONS
Tenant shall not make alterations without Landlord's prior written consent. All approved alterations shall become Landlord's property upon termination unless otherwise agreed.

8. INSURANCE
Tenant shall maintain commercial general liability insurance with a minimum limit of $1,000,000 per occurrence and shall name Landlord as an additional insured.

9. DEFAULT
If Tenant fails to pay rent within ten (10) days of the due date or breaches any other provision, Landlord may terminate this Lease and re-enter the Premises.

10. GOVERNING LAW
This Lease shall be governed by the laws of ________________.

IN WITNESS WHEREOF, the Parties have executed this Lease.

_____________________________          _____________________________
Landlord                                 Tenant

— END OF DOCUMENT —`,
  },
];

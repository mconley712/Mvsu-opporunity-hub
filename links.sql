USE opportunity_hub;
ALTER TABLE opportunities ADD COLUMN Link VARCHAR(255);
INSERT INTO opportunities (CategoryID,Title,Description,AwardAmount,DeadlineDate,EligibilityRules,Link) VALUES
(1,'AnitaB.org Kamala Scholars','Year-long program with a funded trip to the Grace Hopper Celebration, membership and career coaching.',NULL,'2026-09-08',
 'Black and Latine 3rd and 4th year students in technical computing','https://ghc.anitab.org/kamala-scholars'),
(1,'AWIS Undergraduate Scholarships','$2,000 awards for undergraduate women in science. A separate physics and geoscience award is due March 15.',2000,'2027-02-01',
 'Rules differ by award (some limit class year or require AWIS membership). Check the site.','https://awis.org/undergraduate-scholarships/'),
(1,'TCGi Foundation Scholarships','Up to $10,000, paid $2,500 per semester, plus mentoring.',10000,'2027-02-01',
 'Black women in CS, IT or Engineering; 3.3 GPA for college students','https://www.tcgifoundation.org/scholarships');

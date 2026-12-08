USE opportunity_hub;
-- 1. Upcoming deadlines
SELECT Title, DeadlineDate FROM opportunities WHERE DeadlineDate >= CURDATE() ORDER BY DeadlineDate;
-- 2. Filter by major and classification
SELECT Title FROM opportunities
WHERE (EligibleMajor IS NULL OR EligibleMajor='Computer Science')
  AND (EligibleClassification IS NULL OR EligibleClassification='Junior');
-- 3. Track one student's progress (JOIN)
SELECT u.FirstName, o.Title, a.Status, a.SubmissionDate
FROM applications a
JOIN users u ON u.UserID=a.UserID
JOIN opportunities o ON o.OpportunityID=a.OpportunityID
WHERE u.UserID=101;
-- 4. Applications per opportunity (admin report)
SELECT o.Title, COUNT(a.ApplicationID) AS Applicants
FROM opportunities o LEFT JOIN applications a ON a.OpportunityID=o.OpportunityID
GROUP BY o.OpportunityID, o.Title;
-- 5. Foreign key test: this SHOULD fail (no user 999)
INSERT INTO applications (UserID,OpportunityID) VALUES (999,501);

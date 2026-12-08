USE opportunity_hub;
INSERT INTO users (FirstName,LastName,Email,UserType,Major,Classification) VALUES
('Madison','Conley','m.conley@mvsu.edu','Student','Computer Science','Junior'),
('Alan','Smith','a.smith@mvsu.edu','Student','Business Admin','Senior'),
('Sample','Admin','admin@example.edu','Admin',NULL,NULL);
INSERT INTO categories (CategoryName) VALUES ('Scholarship'),('Internship');
INSERT INTO opportunities (CategoryID,Title,Description,AwardAmount,DeadlineDate,EligibilityRules,EligibleMajor,EligibleClassification) VALUES
(1,'MVSU Tech Grant','Sample STEM grant',1000,'2026-12-15','Computer Science majors','Computer Science',NULL),
(2,'Summer AI Co-op','Sample AI co-op',NULL,'2026-11-30','Juniors in Computer Science','Computer Science','Junior'),
(1,'Senior Business Award','Sample award',750,'2027-02-01','Business Admin seniors','Business Admin','Senior'),
(2,'Campus IT Internship','Sample internship',NULL,'2027-01-15','Open to all students',NULL,NULL);
INSERT INTO applications (UserID,OpportunityID,SubmissionDate,Status) VALUES
(101,501,'2026-11-01','Submitted'),
(101,502,NULL,'In Progress');

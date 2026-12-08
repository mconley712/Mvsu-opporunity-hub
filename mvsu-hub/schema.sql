DROP DATABASE IF EXISTS opportunity_hub;
CREATE DATABASE opportunity_hub;
USE opportunity_hub;

CREATE TABLE users (
  UserID INT AUTO_INCREMENT PRIMARY KEY,
  FirstName VARCHAR(50) NOT NULL,
  LastName VARCHAR(50) NOT NULL,
  Email VARCHAR(100) NOT NULL UNIQUE,
  UserType ENUM('Student','Admin') NOT NULL,
  Major VARCHAR(80),
  Classification ENUM('Freshman','Sophomore','Junior','Senior')
) AUTO_INCREMENT=101;

CREATE TABLE categories (
  CategoryID INT AUTO_INCREMENT PRIMARY KEY,
  CategoryName VARCHAR(50) NOT NULL UNIQUE
);

CREATE TABLE opportunities (
  OpportunityID INT AUTO_INCREMENT PRIMARY KEY,
  CategoryID INT NOT NULL,
  Title VARCHAR(120) NOT NULL,
  Description TEXT,
  AwardAmount DECIMAL(10,2),
  DeadlineDate DATE NOT NULL,
  EligibilityRules TEXT,
  EligibleMajor VARCHAR(80),      -- NULL means any major
  EligibleClassification ENUM('Freshman','Sophomore','Junior','Senior'), -- NULL means any
  FOREIGN KEY (CategoryID) REFERENCES categories(CategoryID)
) AUTO_INCREMENT=501;

CREATE TABLE applications (
  ApplicationID INT AUTO_INCREMENT PRIMARY KEY,
  UserID INT NOT NULL,
  OpportunityID INT NOT NULL,
  SubmissionDate DATE,
  Status ENUM('In Progress','Submitted','Awarded') NOT NULL DEFAULT 'In Progress',
  Notes TEXT,
  UNIQUE (UserID, OpportunityID),
  FOREIGN KEY (UserID) REFERENCES users(UserID) ON DELETE CASCADE,
  FOREIGN KEY (OpportunityID) REFERENCES opportunities(OpportunityID)
) AUTO_INCREMENT=901;

CREATE TABLE documents (
  DocumentID INT AUTO_INCREMENT PRIMARY KEY,
  ApplicationID INT NOT NULL,
  DocumentType ENUM('Resume','Transcript','Essay') NOT NULL,
  FilePath VARCHAR(255) NOT NULL,
  UploadDate DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (ApplicationID) REFERENCES applications(ApplicationID) ON DELETE CASCADE
);

# MVSU Opportunity Hub

Tools: GitHub Codespaces (editor), Node.js (runs the JavaScript, no compiler needed), MySQL 8 in Docker.

## 1. Create the repo
On GitHub, make a new repository `mvsu-opportunity-hub` with a README, then Code > Codespaces > Create codespace.

## 2. Add the files
Drag mvsu-hub.zip into the file explorer, then run:

    unzip -o mvsu-hub.zip && cp -r mvsu-hub/. . && rm -r mvsu-hub mvsu-hub.zip

## 3. Start MySQL
    docker run --name hubdb -e MYSQL_ROOT_PASSWORD=hubpass -p 3306:3306 -d mysql:8.4
Wait about 30 seconds. After a Codespace restart, use `docker start hubdb`.

## 4. Build and fill the database
    docker exec -i hubdb mysql -uroot -phubpass < schema.sql
    docker exec -i hubdb mysql -uroot -phubpass < seed.sql
Check: `docker exec -it hubdb mysql -uroot -phubpass opportunity_hub`, then `SHOW TABLES;` (5 tables), then `exit`.
Rerunning schema.sql erases all data.

## 5. Run the site
    npm install
    npm start
Open the PORTS tab and open port 3000. Keep the port Private.

## 6. Test the queries
    docker exec -i hubdb mysql -uroot -phubpass --force -t < queries.sql
The last query should fail with a foreign key error. That proves the link works.

## 7. Save to GitHub
    git add . && git commit -m "Build Opportunity Hub" && git push

## Demo script
1. As Madison, filter by Computer Science and Junior.
2. Track Campus IT Internship, upload a dummy resume, set Submitted.
3. Try tracking it again (blocked as a duplicate).
4. Switch to Admin: see applicant counts, change a deadline, post an opportunity.

## Relationships
- users 1:N applications N:1 opportunities (applications resolves the many-to-many)
- categories 1:N opportunities
- applications 1:N documents

## Limits
"Viewing as" is a demo switch, not a login. Anyone with access can act as anyone, so use fake files only.

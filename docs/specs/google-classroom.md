# Google Classroom integration specification

Google Classroom is the school's learning management system (LMS). It stays the place where:
- classes and rosters live
- teachers post work
- students see what is due
- grades are returned

Prodigym adds the content, practice, analytics and operations around it.

## 1. What lives where

| Thing | System of record | Prodigym's copy |
| --- | --- | --- |
| Users and sign-in | Google Workspace for Education | Profile row keyed by Google user ID |
| Classes (courses), teachers, students | Classroom | Synced mirror: `class_groups`, `enrolments`, `teaching_assignments`, linked by Classroom course ID |
| Assignments students see | Classroom (CourseWork) | The practice set behind each assignment |
| Practice attempts, mastery | Prodigym | Not sent to Classroom except the final grade |
| Grades | Classroom gradebook | Prodigym computes the score; Classroom holds the returned grade |
| Notes, questions, textbook references | Prodigym content layers | Posted into Classroom as links (CourseWork materials) |
| Attendance, timetable | Prodigym | Classroom has no attendance |

## 2. Sign-in

- Google sign-in through Supabase Auth's Google provider.
- The `hd` (hosted domain) parameter suggests the school's domain. The server **also** checks the
  verified email domain against the school's allowed domains, because `hd` is only a hint.
- First sign-in creates a profile and matches it to the synced Classroom roster by Google user ID.
  That sets the role (teacher or student) automatically.
- Parents do not need Google accounts: they get email magic links scoped to their child.

## 3. Two integration levels

### Level 1: Classroom API (works on the free Google Workspace for Education Fundamentals)

| Feature | API | Scope |
| --- | --- | --- |
| Import classes | `courses.list` (teacher's own classes) | `classroom.courses.readonly` |
| Import rosters | `courses.teachers.list`, `courses.students.list` | `classroom.rosters.readonly`, `classroom.profile.emails` |
| Post a practice set as an assignment | `courses.courseWork.create`, type `ASSIGNMENT`, a link material to the practice set, `maxPoints`, `dueDate` | `classroom.coursework.students` |
| Post a note or chapter as material | `courses.courseWorkMaterials.create` with a link | `classroom.courseworkmaterials` |
| Return grades | `courses.courseWork.studentSubmissions.patch` (`draftGrade`, `assignedGrade`), then `return` | `classroom.coursework.students` |
| Stay in sync | `registrations.create` for `COURSE_ROSTER_CHANGES` and `COURSE_WORK_CHANGES` to a Cloud Pub/Sub topic; nightly full sync as a backstop | `classroom.push-notifications` |

**Constraint:** Classroom only lets the Google Cloud project that *created* a piece of CourseWork
change it or grade its submissions. So grade passback works only for assignments posted from
Prodigym. Grades for work the teacher created by hand in Classroom stay in Classroom.

**Authorization:** each teacher grants Classroom access once, using incremental authorization
after sign-in. The server stores the teacher's refresh token encrypted (Supabase Vault) and
calls the API on their behalf. Later, a school admin may set up domain-wide delegation for a
whole-school roster sync instead of relying on each teacher.

### Level 2: Classroom add-on (needs Education Plus or the Teaching and Learning upgrade)

A Classroom add-on shows Prodigym inside Classroom: teachers attach a practice set from the
Classroom "Add-ons" menu, students do it in an iframe without leaving Classroom, and grades pass
back automatically. Google requires the school to hold Google Workspace for Education Plus or
the Teaching and Learning upgrade for teachers to use add-ons
([Google help](https://support.google.com/edu/classroom/answer/12351654)). We build Level 1
first; Level 2 is for schools that have one of those licences.

## 4. Data mapping

```text
Classroom course (id, name, section)  ──1:1──  class_group + teaching_assignment (course_id e.g. sslc-maths)
Classroom teacher / student (userId)   ──1:1──  profiles.google_user_id, memberships(role)
Classroom CourseWork (id)              ──1:1──  assignments.classroom_coursework_id
Classroom StudentSubmission (id)       ──1:1──  submissions.classroom_submission_id
```

- An admin maps each Classroom course to a grade, section and syllabus course once, for example
  "10 A Maths" → `sslc-maths`.
- Unmapped courses are ignored.
- Migration `0002_google_classroom.sql` adds these link columns and a `classroom_sync_runs` log.

## 5. Sync rules

- **Roster:** Classroom wins. Students added in Classroom appear in Prodigym. Students removed are
  marked inactive, never deleted, so their history is kept.
- **Assignments:** Prodigym creates them; edits made in Classroom to the title or due date are
  read back on the next sync.
- **Grades:** pushed when a student finishes, as a draft grade. The teacher returns them in
  Classroom, or Prodigym returns them if the teacher ticked "return automatically".
- **Failures:** every sync run is logged. A failed call is retried with backoff. A teacher whose
  token was revoked is asked to reconnect.

## 6. Google project setup (one-time, by the school or by us)

1. Create a Google Cloud project; enable the Classroom API (and Pub/Sub for push notifications).
2. Configure the OAuth consent screen:
   - **Internal:** if the app is published only inside one school's Workspace, no Google
     verification is needed.
   - **External:** for many schools, Google's app verification is required for the sensitive
     Classroom scopes.
3. Add the OAuth client to Supabase Auth's Google provider.
4. The school's Workspace admin allows the app (API controls → App access control). If they
   choose to, they also set up domain-wide delegation for the service account.

## 7. Open questions

- Will the pilot school have Education Fundamentals only, or Education Plus? This decides whether
  Level 2 is in scope.
- Does the school want parents on Classroom guardian summaries as well as our emails, or ours only?

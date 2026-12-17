-- Run after migration. Seeds DC/DOSA forms from legacy formData (external URLs).
INSERT INTO documents (title, program, sort_order, external_url, accessibility_status)
VALUES
  ('Drug Court team contact list', 'dc_dosa', 1, 'https://clark.wa.gov/media/document/56217', 'processed'),
  ('DOSA team contact list', 'dc_dosa', 2, 'https://clark.wa.gov/media/document/56218', 'processed'),
  ('Application to phase up to 2 Drug Court', 'dc_dosa', 3, 'https://clark.wa.gov/media/document/56220', 'processed'),
  ('Application to phase up to 3 Drug Court', 'dc_dosa', 4, 'https://clark.wa.gov/media/document/56221', 'processed'),
  ('Application to phase up to 4 Drug Court', 'dc_dosa', 5, 'https://clark.wa.gov/media/document/56222', 'processed'),
  ('Application to graduate Drug Court', 'dc_dosa', 6, 'https://clark.wa.gov/media/document/56219', 'processed'),
  ('Community service log with sites', 'dc_dosa', 7, 'https://clark.wa.gov/media/document/56223', 'processed'),
  ('Needs Assessment Form', 'dc_dosa', 8, 'https://clark.wa.gov/media/document/56224', 'processed'),
  ('Job Search Form', 'dc_dosa', 9, 'https://clark.wa.gov/media/document/56225', 'processed'),
  ('Health Care Form', 'dc_dosa', 10, 'https://clark.wa.gov/media/document/106901', 'processed'),
  ('Request Form', 'dc_dosa', 11, 'https://clark.wa.gov/media/document/113391', 'processed'),
  ('Life Story Template', 'dc_dosa', 12, 'https://clark.wa.gov/media/document/106906', 'processed'),
  ('Recovery support documentation', 'dc_dosa', 13, 'https://clark.wa.gov/media/document/135166', 'processed'),
  ('Recovery Passport', 'dc_dosa', 14, 'https://clark.wa.gov/media/document/78211', 'processed'),
  ('Personal Budget Form - Excel version', 'dc_dosa', 15, 'https://clark.wa.gov/media/document/152841', 'processed'),
  ('Personal Budget Form - PDF fillable version', 'dc_dosa', 16, 'https://clark.wa.gov/media/document/78361', 'processed'),
  ('Court approved housing interview form', 'dc_dosa', 17, 'https://clark.wa.gov/media/document/181586', 'processed'),
  ('Drug Court/DOSA Exit Interview', 'dc_dosa', 18, 'https://forms.office.com/g/6YfVva7i7R', 'processed'),
  ('Fix it ticket', 'dc_dosa', 19, 'https://clark.wa.gov/media/document/188261', 'processed')
;
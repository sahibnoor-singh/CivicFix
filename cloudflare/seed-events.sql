INSERT INTO report_events(report_id,message,created_at)
SELECT id, 'Report submitted by Asha', created_at FROM reports WHERE sample=1 AND NOT EXISTS (SELECT 1 FROM report_events e WHERE e.report_id=reports.id);
INSERT INTO report_events(report_id,message,created_at)
SELECT id, 'Assigned to officer Rohan Mehta', created_at FROM reports WHERE sample=1 AND NOT EXISTS (SELECT 1 FROM report_events e WHERE e.report_id=reports.id AND e.message='Assigned to officer Rohan Mehta');
INSERT INTO report_events(report_id,message,created_at)
SELECT id, 'Rohan Mehta assigned Wasim, Geeta', '2026-11-30T11:30:00Z' FROM reports WHERE id='CF-1001' AND NOT EXISTS (SELECT 1 FROM report_events WHERE report_id='CF-1001' AND message='Rohan Mehta assigned Wasim, Geeta');
INSERT INTO report_events(report_id,message,created_at)
SELECT id, 'Wasim started work', '2026-11-30T14:10:00Z' FROM reports WHERE id='CF-1001' AND NOT EXISTS (SELECT 1 FROM report_events WHERE report_id='CF-1001' AND message='Wasim started work');
INSERT INTO report_events(report_id,message,created_at)
SELECT id, 'Rohan Mehta assigned Wasim', '2026-12-01T10:15:00Z' FROM reports WHERE id='CF-1002' AND NOT EXISTS (SELECT 1 FROM report_events WHERE report_id='CF-1002' AND message='Rohan Mehta assigned Wasim');
INSERT INTO report_events(report_id,message,created_at)
SELECT id, 'Officer reply: The team will review this after the next scheduled inspection.', '2026-12-03T09:00:00Z' FROM reports WHERE id='CF-1004' AND NOT EXISTS (SELECT 1 FROM report_events WHERE report_id='CF-1004' AND message LIKE 'Officer reply:%');
INSERT INTO report_events(report_id,message,created_at)
SELECT id, 'Rohan Mehta assigned Geeta', '2026-11-25T09:15:00Z' FROM reports WHERE id='CF-1005' AND NOT EXISTS (SELECT 1 FROM report_events WHERE report_id='CF-1005' AND message='Rohan Mehta assigned Geeta');
INSERT INTO report_events(report_id,message,created_at)
SELECT id, 'Geeta started work', '2026-11-25T12:00:00Z' FROM reports WHERE id='CF-1005' AND NOT EXISTS (SELECT 1 FROM report_events WHERE report_id='CF-1005' AND message='Geeta started work');
INSERT INTO report_events(report_id,message,created_at)
SELECT id, 'Example marked completed', '2026-11-26T15:30:00Z' FROM reports WHERE id='CF-1005' AND NOT EXISTS (SELECT 1 FROM report_events WHERE report_id='CF-1005' AND message='Example marked completed');
INSERT INTO report_events(report_id,message,created_at)
SELECT id, 'Rohan Mehta assigned Arun', '2026-12-01T15:00:00Z' FROM reports WHERE id='CF-1006' AND NOT EXISTS (SELECT 1 FROM report_events WHERE report_id='CF-1006' AND message='Rohan Mehta assigned Arun');

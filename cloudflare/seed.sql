INSERT OR IGNORE INTO reports (id,title,department,location,description,status,image,officer,citizen,sample,created_at) VALUES
('CF-1001','Fallen tree blocking the road','Roads','Model Town, Patiala','A fallen tree is blocking part of the road near the neighbourhood park.','In progress','trees','Rohan Mehta','Asha',1,'2026-11-30T09:10:00Z'),
('CF-1002','Exposed wire hanging low','Electricity','Urban Estate, Patiala','An exposed wire is hanging low near the pavement.','Assigned','wire','Rohan Mehta','Asha',1,'2026-12-01T08:20:00Z'),
('CF-1003','Torn poster on public wall','Sanitation','Tripuri, Patiala','A torn poster and adhesive need to be removed from a public wall.','Submitted','poster','Rohan Mehta','Asha',1,'2026-12-02T10:05:00Z'),
('CF-1004','Grass spreading onto the road','Roads','Punjabi Bagh, Patiala','Overgrown grass is obstructing the edge of the road.','Submitted','grass','Rohan Mehta','Asha',1,'2026-12-02T13:30:00Z'),
('CF-1005','Garbage cleared near market','Sanitation','Leela Bhawan, Patiala','Accumulated rubbish was collected and the area was cleaned.','Completed','garbage','Rohan Mehta','Asha',1,'2026-11-25T08:00:00Z'),
('CF-1006','Pothole near bus stop','Roads','Bus Stand, Patiala','A pothole is affecting traffic near the bus stop.','Assigned','road','Rohan Mehta','Asha',1,'2026-12-01T11:00:00Z');
INSERT OR IGNORE INTO report_workers(report_id,worker) VALUES ('CF-1001','Wasim'),('CF-1001','Geeta'),('CF-1002','Wasim'),('CF-1005','Geeta'),('CF-1006','Arun');

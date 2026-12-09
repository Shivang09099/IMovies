import { Col, Container, Nav, Row } from 'react-bootstrap';
import { NavLink, Outlet } from 'react-router-dom';
import { MdDashboard, MdMovie, MdTheaters, MdSchedule, MdConfirmationNumber, MdRateReview, MdPeople } from 'react-icons/md';

const links = [
  ['/admin', 'Dashboard', MdDashboard, true],
  ['/admin/movies', 'Movies', MdMovie],
  ['/admin/theaters', 'Theaters', MdTheaters],
  ['/admin/shows', 'Shows', MdSchedule],
  ['/admin/bookings', 'Bookings', MdConfirmationNumber],
  ['/admin/reviews', 'Reviews', MdRateReview],
  ['/admin/users', 'Users', MdPeople],
];

// Sidebar + content area for every admin page
export default function AdminLayout() {
  return (
    <Container fluid="lg" className="py-4">
      <Row className="g-4">
        <Col md={3} lg={2}>
          <Nav className="flex-md-column gap-1 im-admin-nav flex-nowrap overflow-auto">
            {links.map(([to, label, Icon, end]) => (
              <Nav.Link key={to} as={NavLink} to={to} end={end} className="text-nowrap">
                <Icon className="me-2" />
                {label}
              </Nav.Link>
            ))}
          </Nav>
        </Col>
        <Col md={9} lg={10}>
          <Outlet />
        </Col>
      </Row>
    </Container>
  );
}

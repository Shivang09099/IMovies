import { Container, Nav, Navbar, NavDropdown } from 'react-bootstrap';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { BiCameraMovie } from 'react-icons/bi';
import { useAuth } from '../context/AuthContext';

export default function Header() {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const onLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <Navbar expand="md" variant="dark" className="im-navbar" sticky="top">
      <Container>
        <Navbar.Brand as={Link} to="/" className="fw-bold">
          <BiCameraMovie className="me-1 text-danger" size={26} /> IMovies
        </Navbar.Brand>
        <Navbar.Toggle aria-controls="main-nav" />
        <Navbar.Collapse id="main-nav">
          <Nav className="me-auto">
            <Nav.Link as={NavLink} to="/" end>Movies</Nav.Link>
            {user && !isAdmin && (
              <>
                <Nav.Link as={NavLink} to="/bookings">My Bookings</Nav.Link>
                <Nav.Link as={NavLink} to="/watchlist">Watchlist</Nav.Link>
              </>
            )}
            {isAdmin && <Nav.Link as={NavLink} to="/admin">Admin Dashboard</Nav.Link>}
          </Nav>
          <Nav>
            {user ? (
              <NavDropdown title={`Hi, ${user.name.split(' ')[0]}`} align="end" id="user-menu">
                <NavDropdown.ItemText className="small text-muted">{user.email}</NavDropdown.ItemText>
                <NavDropdown.Divider />
                <NavDropdown.Item onClick={onLogout}>Log out</NavDropdown.Item>
              </NavDropdown>
            ) : (
              <>
                <Nav.Link as={NavLink} to="/login">Login</Nav.Link>
                <Nav.Link as={NavLink} to="/register" className="btn btn-danger btn-sm text-white px-3 ms-md-2">
                  Sign up
                </Nav.Link>
              </>
            )}
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}

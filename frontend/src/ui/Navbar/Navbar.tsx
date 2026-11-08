import Filters from "../Filters/Filters"
import {Link} from "react-router"

export default function Navbar(){
    return(
        <nav className="navbar flex justify-evenly items-center">
            <ul className="flex space justify-evenly w-full">
                <li><Link to="/">Home</Link></li>
                <li><Link to="/candles">Candles</Link></li>
                <li><Link to="/login">Log In</Link></li>
                <li><Filters></Filters></li>
            </ul>
        </nav>
    )
}
import {Link} from "react-router"
import Filters from "../Filters/Filters";

export default function Navbar(){
    return(
        <nav className="navbar flex justify-evenly items-center text-xl">
            <ul className="flex space justify-evenly w-full margin">
                <li className="pt-0.5"><Link to="/">Home</Link></li>
                <li className="pt-0.5"><Link to="/candles">Candles</Link></li>
                <li className="pt-0.5"><Link to="/login">Log In</Link></li>
                <li><Filters /></li>
            </ul>
        </nav>
    )
}
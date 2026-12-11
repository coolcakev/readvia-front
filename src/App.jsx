import Header from "@components/layout/Header/Header";
import Footer from "@components/layout/Footer/Footer";
import Router from "@components/common/Router/Router";
import { useLocation } from "react-router-dom";

import "./styles/index.scss";

const App = () => {
    const { pathname } = useLocation();
    const isAuthPage = ["/login", "/register"].includes(pathname);

    const isNeedHeader =
        ["/", "/shop", "/add", "/card", "/login", "/register"].includes(pathname) ||
        pathname.startsWith("/books/");

    return (
        <div className={`app${isAuthPage ? " app--auth" : ""}`}>
            {isNeedHeader && <Header />}

            <main>
                <Router />
            </main>

            <Footer />
        </div>
    );
};

export default App;
import {useLocation} from "react-router-dom";
import {useEffect, useState} from "react";

const NotFound = () => {
    const location = useLocation();
    const [catUrl, setCatUrl] = useState<string | null>(null);
    const [imgLoaded, setImgLoaded] = useState(false);

    const params = new URLSearchParams(location.search);
    const code = Number(params.get("code")) || (location.state as any)?.code || 404;
    const message = params.get("message") || (location.state as any)?.message || "Oops! Page not found";

    useEffect(() => {
        console.error("Error page:", code, message, "Path:", location.pathname);
        document.title = `Error ${code} - CinePortal`;

        setImgLoaded(false); // reset loading state on URL change
        fetch("https://api.thecatapi.com/v1/images/search")
            .then((res) => res.json())
            .then((data) => setCatUrl(data?.[0]?.url || null))
            .catch(() => setCatUrl(null));
    }, [code, message, location.pathname]);

    return (
        <main className="min-h-screen flex items-center justify-center bg-background">
            <section className="text-center px-6 py-12">
                <h1 className="text-4xl font-bold mb-4">Error {code}</h1>
                <p className="text-lg text-muted-foreground mb-6">{message}</p>
                {catUrl && (
                    <div className="flex flex-col items-center">
                        <img
                            src={catUrl}
                            alt={`Random cat image for error ${code}`}
                            className={`mx-auto rounded-lg shadow-md max-w-md max-h-100 w-full h-auto object-contain transition-opacity duration-2000 ${
                                imgLoaded ? "opacity-100" : "opacity-0"
                            }`}
                            loading="lazy"
                            onLoad={() => setImgLoaded(true)}
                            onError={() => setImgLoaded(false)}
                        />
                        <div
                            className={`text-lg text-muted-foreground mt-4 transition-opacity duration-2000 ${
                                imgLoaded ? "opacity-100" : "opacity-0"
                            }`}
                        >
                            While you're here, enjoy this picture of a random cat...
                        </div>
                    </div>
                )}
                <div className="mt-8">
                    <a href="/" className="underline text-primary hover:opacity-80">
                        Return to Home
                    </a>
                </div>
            </section>
        </main>
    );
};

export default NotFound;

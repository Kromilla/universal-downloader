async function testCobalt() {
    try {
        const res = await fetch('https://api.cobalt.tools/', {
            method: 'POST',
            headers: {
                "Accept": "application/json",
                "Content-Type": "application/json",
                "Origin": "https://cobalt.tools",
                "Referer": "https://cobalt.tools/"
            },
            body: JSON.stringify({
                url: "https://www.youtube.com/watch?v=lBcCUbFhliE",
            })
        });
        const data = await res.json();
        console.log("SUCCESS:", data);
    } catch (e) {
        console.error("ERROR:", e);
    }
}

testCobalt();

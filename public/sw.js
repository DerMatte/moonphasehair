self.addEventListener("push", (event) => {
	if (event.data) {
		const data = event.data.json();
		const options = {
			body: data.body,
			icon: data.icon || "/favicon.ico",
			badge: "/favicon.ico",
			vibrate: [100, 50, 100],
			data: {
				dateOfArrival: Date.now(),
				primaryKey: "1",
				url: data.url || "/",
			},
			tag: data.tag || "default",
			requireInteraction: data.requireInteraction || false,
		};
		event.waitUntil(self.registration.showNotification(data.title, options));
	}
});

self.addEventListener("notificationclick", (event) => {
	event.notification.close();
	const rawUrl = event.notification.data?.url;
	const safeUrl =
		typeof rawUrl === "string" &&
		rawUrl.startsWith("/") &&
		!rawUrl.startsWith("//")
			? rawUrl
			: "/";
	event.waitUntil(clients.openWindow(safeUrl));
});

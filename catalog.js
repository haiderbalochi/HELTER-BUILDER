const projects=[
['TarkPlace','Ecommerce','Wireless audio storefront with a live shopping bag, free shipping and cash on delivery.','tarkplace.webp','https://tarkplace.store',true],
['Untouch Restaurant','Hospitality','A charcoal kitchen storefront with menu categories, cart and delivery estimates.','untouch.jpg','https://untouchresturant.vercel.app'],
['Aut0max','AI automation','A desktop video automation product and a terminal-inspired launch site.','aut0max.webp','https://aut0max.web.app',true],
['Mahrooj','Ecommerce','An editorial storefront for contemporary women’s fashion.','mahrooj.webp'],
['LeoX','Portfolio','A portfolio for a Minecraft creator and animator.','leox.webp','https://leox.vercel.app'],
['Centerface AI','AI video editor','Video editing with AI tools.',null,'https://centerface.web.app'],
...['Doto UI','Minal Enterprises','PK Launcher','Wispify','RealXrTTs','Danger Agent X','Flownook','POX','WASA App','Kite'].map(n=>[n,'Collaboration','',null,n==='PK Launcher'?'https://pklauncher.xyz':null])
]
const services={
'Websites & ecommerce':'Responsive websites, storefronts, restaurant ordering, reservations and payment integrations.',
'Mobile & desktop apps':'Android and iOS applications, Windows software and connected admin dashboards.',
'AI & automation':'AI assistants, content tools and workflow automation.',
'Business software':'Custom APIs, databases, restaurant POS systems and reporting.',
'Design & motion':'UI/UX, product prototypes, branding, video editing and interactive graphics.',
'Maintenance & SEO':'Redesigns, bug fixes, hosting setup, speed improvements and search optimization.'
}
const plans=[
['Basic Website',8000,'3–5',7,'Professional responsive restaurant website|Digital menu with prices|Restaurant image gallery|WhatsApp contact|Google Maps|Social links|Contact and About sections|Basic SEO'],
['Standard Website',15000,'5–8',15,'Everything in Basic Website|Premium custom design|Food ordering system and cart|WhatsApp orders|Food categories and customization|Deals and discounts|Table reservation requests|Feedback form|Speed optimization'],
['Premium Website',30000,'10–15',30,'Everything in Standard Website|Management dashboard|Menu and price editor|Order management|Customer registration and login|Order history and status updates|Online payment gateway|Cash on delivery|Coupons and promo codes|Sales reports and analytics|Customer database|Advanced SEO'],
['Basic Android App',20000,'7–10',15,'Custom branding and professional app design|Digital menu, categories and prices|WhatsApp ordering|Location and contact details|Offers and deals'],
['Advanced Android App',40000,'15–25',30,'Everything in Basic Android App|Customer login and registration|Cart and checkout|Online ordering|Admin dashboard|Push notifications|Order tracking and history|Cash on delivery|Payment gateway|Discounts and coupons'],
['Complete Restaurant Digital Solution',65000,'25–35',45,'Premium website and Advanced Android app|Shared admin dashboard|Synchronized menu|Central order and customer management|Online payments|Push notifications|Sales and revenue reports|Campaigns and coupons|Restaurant branding|Source code handover']
]
if(typeof module!=='undefined')module.exports={plans,services}

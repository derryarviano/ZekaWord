# WOPH pet care — design direction

User direction, 31 October 2026: choose a hamster or little rabbit; learning earns coins to exchange for food and toys; pets request care through spoken English bubbles, with fullness and energy indicators and ball play.

## Proposed child experience
- Choose one pet per child profile, with no account sharing or voice uploads added.
- Finish a short learning activity to earn a small, fixed reward. Assisted attempts count; mistakes do not remove coins. No timed bonus, streak pressure, randomized purchases or real-money currency.
- Visit the pet, see one request with an illustration and replayable narration, then perform one clear action.
- Requests: “I’m hungry” → food; “I’m sleepy” → bed; “I’m dirty” → gentle brush; “Let’s play” → ball or species-appropriate toy. Indonesian equivalents available.
- Fullness, energy and cleanliness use three simple visual states before numerical meters. They describe the fictional game state, not real animal-care advice.
- Basic food, water, rest and grooming remain free. Coins unlock optional treats, toys and decorations. Needs do not decay while the app is closed. The pet does not die, become ill, or guilt the child for leaving.
- Offer an optional nickname entered by a parent; no pet names or child activity sent to a server without an approved privacy change.

## Assets and implementation
- Initial Higgsfield project: https://higgsfield.ai/3d-jutsu/1dc35411-a31b-49c6-ae1b-0ff4f01677c6
- Modelled in 3D Jutsu: hamster, arena, sleeping house, cushion, food/water bowls, bottle, ball, brush, exercise wheel. Carrot and leafy-green props added for the requested reward direction.
- Initial models are procedural, editable static geometry. The hamster root groups body parts but is not a skeletal animation rig.
- Still required: rabbit model; hamster/rabbit-specific animation rigs; idle, walk, eat, drink, grooming, sleep and ball-play animations; mobile optimization; separate asset exports; audio; UI, coin ledger, reward validation, inventory and local save migration; device testing.
- Keep bubbles, indicators and shop controls in the app UI, not baked into model textures. Store care state separately per local child profile.
- Camera requirement: horizontal orbit through 360 degrees, bounded elevation above the floor, bounded two-finger zoom, and an easy reset-to-pet button. Distinguish an orbit gesture from dragging a care item; pause orbit while an item is held. Test back/side visibility, occlusion by enclosure walls, camera clipping, and mobile frame rate before delivery.
- Hamster activity remains excluded from the current APK. Creating these assets does not integrate or activate a game engine.

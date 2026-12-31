// Everything anybody says. In each chat entry: q = question, n = the two normal answers, c = the crazy one.
const TALK = {
  // Small talk any customer can ask
  any: [
    {q:"So, been busy today?", n:["Yeah, pretty steady.","Not too bad, actually."], c:"I've cut 400 heads since sunrise. Nine of them were attached."},
    {q:"Got any plans for the weekend?", n:["Just relaxing at home.","Might see a movie."], c:"I'm fighting a goose. It's for the title."},
    {q:"Crazy weather we're having, huh?", n:["Yeah, hope it clears up.","They said rain on Friday."], c:"That was me. I'm sorry. I'm still learning the buttons."},
    {q:"You watch the game last night?", n:["Yeah, what a finish!","Nah, I missed it."], c:"I was the ball."},
    {q:"How long have you been cutting hair?", n:["About eight years now.","Since right after school."], c:"You're my first human. The coconuts said I was ready."},
    {q:"You from around here?", n:["Yep, born and raised.","I moved here a while back."], c:"I'm from underneath here. Way underneath."},
    {q:"Got any kids?", n:["Two, they're a handful.","Not yet, maybe someday."], c:"Eleven thousand. Most of them are in the pond."},
    {q:"What'd you have for lunch?", n:["Just a sandwich.","Leftover pasta."], c:"A candle. Vanilla. I was told it was seasonal."},
    {q:"Any good shows lately?", n:["I'm rewatching an old sitcom.","There's a decent cop one."], c:"I watch my neighbour's microwave. Season four is unbelievable."},
    {q:"How was the traffic getting in?", n:["Bumper to bumper.","Not bad this morning."], c:"I don't use roads anymore. The roads know why."},
    {q:"You a dog person or a cat person?", n:["Dogs, for sure.","Cats. Less work."], c:"I'm legally neither until the hearing."},
    {q:"Do you work out?", n:["I try to go twice a week.","I walk a lot."], c:"I bench press this building every night. That's why the door sticks."},
    {q:"What do you do for fun?", n:["I play a little guitar.","Mostly video games."], c:"I mail myself to other countries and act surprised."},
    {q:"Ever been on a cruise?", n:["Once. The buffet was great.","No, I get seasick."], c:"I married one. We don't talk about the iceberg."},
    {q:"You drink coffee?", n:["Two cups every morning.","I'm more of a tea person."], c:"I haven't blinked since 2011, so no, I don't need it."},
    {q:"You see that new burger place opened?", n:["Yeah, I want to try it.","I heard the fries are good."], c:"I opened it. There are no burgers. It's a trap for my brother."},
    {q:"Did you sleep well?", n:["Like a baby.","Could've used another hour."], c:"I sleep standing in the walk-in freezer so the dreams stay fresh."},
    {q:"What kind of music are you into?", n:["Classic rock, mostly.","A bit of everything."], c:"Just the sound of one specific fridge. I have it on vinyl."},
    {q:"Do you cook much?", n:["I do a decent stir fry.","I mostly order in."], c:"I boiled a trophy once. The soup tasted like winning."},
    {q:"Got a favourite holiday?", n:["Thanksgiving, for the food.","Christmas, easy."], c:"Tooth Wednesday. You'll find out."},
    {q:"Is this your own shop?", n:["Yep, opened it myself.","I run it, yeah."], c:"I won it from a horse. He still has a key."},
    {q:"What's your sign?", n:["Libra, I think.","I'm a Taurus."], c:"Wet Floor."},
    {q:"Been on vacation lately?", n:["Went to the beach in June.","Not in ages."], c:"I spent two weeks inside a piano. All-inclusive."},
    {q:"Think prices are getting crazy?", n:["Yeah, eggs are wild now.","Everything's gone up."], c:"I pay for everything in bees. The rate is excellent."},
    {q:"Do you believe in ghosts?", n:["Not really.","I've had a weird feeling once."], c:"Ask the guy whose lap you're sitting in."},
    {q:"What did you want to be as a kid?", n:["An astronaut, like everyone.","A firefighter."], c:"A lamp. I got pretty close, too."},
    {q:"Do you get along with your neighbours?", n:["Yeah, they're nice people.","We wave, that's about it."], c:"They voted me mayor of their attic."},
    {q:"What car do you drive?", n:["An old Civic.","I just take the bus."], c:"Four roombas and a prayer."},
    {q:"Can you swim?", n:["Yeah, learned as a kid.","Not very well."], c:"Water moves out of the way when it sees me. We have history."},
    {q:"Any siblings?", n:["One older sister.","Nope, only child."], c:"Just the one in the mirror, and he's behind on rent."},
    {q:"You ever meet anyone famous?", n:["I saw an actor at the airport once.","Not that I know of."], c:"I taught the moon how to do its face."},
    {q:"What's the secret to a good life?", n:["Good friends, I'd say.","Enough sleep and water."], c:"Never let a duck learn your full name."}
  ],

  // They love the cut
  good: [
    {q:"Whoa. How are you so good at cutting hair?!", n:["Years of practice.","I went to a great barber school."], c:"I can hear each hair scream its preferred length."},
    {q:"This is perfect! Where did you learn this?", n:["My uncle taught me.","Lots of online videos."], c:"A lobster showed me in a dream. He had the hands for it."},
    {q:"It's exactly like the picture! How?!", n:["I just followed the photo.","Good scissors help a lot."], c:"I'm the one who took that picture. From inside your closet. In 2042."},
    {q:"I look incredible. What's your secret?", n:["Take it slow, check both sides.","Sharp tools, steady hands."], c:"I trained on 600 angry hedgehogs and one very patient one."},
    {q:"Best haircut of my life! How do you do it?", n:["I just love the job.","Thanks, it's all about the details."], c:"My hands are two smaller barbers."},
    {q:"Dude! How'd you get so talented?", n:["I practised on my friends.","Just been at it a long time."], c:"I lost a bet with a hedge wizard and now I can't stop."},
    {q:"Are you some kind of genius?", n:["Ha, no, just careful.","You've got good hair to work with."], c:"No, I'm three geniuses in a very long coat."},
    {q:"I'm going to cry, it's so good. How?!", n:["Aw, happy to help.","I had a good teacher."], c:"I blacked out and the scissors told me their plan."}
  ],
  // Not what they asked for
  off: [
    {q:"Uh... this isn't what I asked for. What happened?", n:["Sorry, I misread the photo.","I got a bit carried away."], c:"I cut what your hair asked for. It had some things to say about you."},
    {q:"This doesn't look like the picture at all?", n:["I can see that, my mistake.","It'll look better in a week."], c:"The picture is wrong. I've called it. It's coming in to apologise."},
    {q:"Did you even look at my photo?", n:["I did, I just slipped up.","Honestly, not enough."], c:"I looked at it so hard it looked back. We agreed on this."},
    {q:"Why is it like... half right?", n:["I ran out of time, sorry.","The other half was tricky."], c:"The other half is due out next spring. You've been pre-ordered."},
    {q:"Hold on. Why's it all uneven?", n:["I should've checked both sides.","Your head moved a little."], c:"It's perfectly even. The planet is tilted. Take it up with them."},
    {q:"So this is a different haircut. Why?", n:["I mixed up the lengths.","My bad, I misheard you."], c:"You'll need this one where you're going. Do not take the bus."}
  ],
  // Disaster
  awful: [
    {q:"WHY IS IT SO BAD?!", n:["I'm really sorry, I messed up.","I'm having an off day."], c:"It isn't bad. It's a map. Follow it and tell no one."},
    {q:"What did you DO to me?!", n:["I made a mistake, I'm sorry.","The clippers slipped."], c:"I've made you invisible to owls. You're welcome."},
    {q:"My mom is going to scream. How is it this terrible?", n:["I can try to fix it.","I'm still learning."], c:"She'll scream because she'll know. She had the same one in the war against the geese."},
    {q:"Have you ever cut hair before?!", n:["Yes, this one just went wrong.","I'm fairly new, sorry."], c:"Is that what this is? I thought we were defusing you."},
    {q:"How can one person be THIS bad at hair?", n:["I lost my focus, sorry.","It's not my best work."], c:"It took a team. The rest of them live in the vents."},
    {q:"I have a wedding tomorrow! Why does it look like this?!", n:["I'm so sorry about that.","Maybe wear a hat?"], c:"Now nobody will look at the bride. That's what she paid me for."}
  ],

  crazyReact: ["HAHAHA what?!","...I love this place.","Wait. WHAT?","I'm telling everyone about you.","Okay, that's the best answer I've ever heard.","Hah! You're unwell. Keep going.","I have so many follow-up questions.","Respect."],
  boringReact: ["Oh. Cool, cool.","Mm. Right.","...Okay then.","Huh. Neat, I guess.","I kind of expected more from you.","Yeah... everyone says that."],
  silentReact: ["...Hello?","Okay, awkward.","Tough crowd.","So we're just not talking. Cool."],
  slow: ["Is this gonna take much longer?","My leg fell asleep. Both of them.","I had hair when I sat down AND a schedule."],
  showPic: ["Here, I brought a picture.","Look, like this photo.","Make it look like this.","I want exactly this. See?","I've had this in my wallet for months."]
};

# The change

The mobile app ships next week. Add a fourth channel, "push": the title,
a newline, then the text, cut at 100 characters. Push gateways and the
SMS carrier both reject anything but plain ASCII, so sms and push strip
accents and emoji after cutting. Email and Slack stay as they are.

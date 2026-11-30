# Offline Chinese-script validation

`TSCharacters.txt` is the unmodified character dictionary from OpenCC:
https://github.com/BYVoid/OpenCC/blob/master/data/dictionary/TSCharacters.txt

Its accompanying upstream `OpenCC-LICENSE.txt` contains the applicable license.
The validator rejects unambiguous Traditional characters in Chinese teaching
fields. Context-sensitive Chinese usage and translation quality still require
the native Chinese review; this dictionary is not evidence of human approval.
No network service or generative feature runs during validation or in the app.

> From "AD&D Forgotten Realms Vol. I: Pool of Radiance - Exhaustive Game Information" v2.00 by Stephen S. Lee, licensed CC BY-NC 4.0. Text unchanged; see README.md in the faq folder.

## 12 - Technical Analysis

#### 12.1.1 - Useful Hacking Utilities and References

Gold Box Companion is not just useful for playing the game; it now includes numerous utilities useful for hacking. http://gbc.zorbus.net/

DAXDump and ECLDump can be used to unpack the \*.DAX files.  You may download it from: http://gbc.zorbus.net/daxdump.zip

Gold Box Explorer will allow you to investigate the contests of \*.DAX and \*.ECL files.  Its project page is at: https://github.com/bsimser/Gold-Box-Explorer The Curse of the Azure Bonds remake is for the sequel, but it was helpful for figuring out Gold Box-specific mechanics: http://simeonpilgrim.com/blog/2008/07/22/curse-of-the-azure-bonds-build-1013/

The executable is partially compressed.  You can use UNP to decompress it (which should not interfere with playing the game), site requires using the Internet Archive: http://unp.bencastricum.nl/

To disassemble the executables, IDA Pro v5 Free works well: https://downloads.scummvm.org/frs/extras/IDA/idafree50.exe Ghidra might be the superior tool someday, but among other problems it cannot natively handle DOS overlays, which is a deal-killer for the Gold Box games. IDA Pro v6.\* works significantly better, if you can get your hands on it; the manufacturer no longer sells or supports it, and v7+ won't work for DOS analysis.  IDA Pro v6.\* adds support for pointers in structs and improves \_\_usercall but still does not truly understand Turbo Pascal, and you still can't do some things like define an array of function pointers, or specify a parameter in 3 separate registers (both of which happen in the Gold Box games).

x86 assembly reference: https://c9x.me/x86/

x86 interrupt reference: https://www.cs.cmu.edu/~ralf/files.html

DOS memory map: https://www.osdata.com/system/physical/memmap.htm https://www.osdata.com/system/physical/lowmem.htm

TPv6PG refers to the Turbo Pascal v6 Programmer's Guide. TPv6LR refers to the Turbo Pascal v6 Library Reference.

#### 12.1.2 - Program Overview

Pool of Radiance is written in Pascal.  One way to eliminate most possible languages is to inspect human-readable strings in the executable related to normal program function: standard Pascal strings begin with the length of the string, but C strings do not and are always null-terminated.  (You cannot use fatal error messages or DOS interrupt calls for this purpose.  This assumes the strings were placed by the compiler -- all bets are off if a programmer did so manually, which does happen here sometimes.)

SSI used Turbo Pascal for the Gold Box games -- you can confirm by comparing library functions written in machine code with the Turbo Pascal compiler.  Pool of Radiance v1.0 must have been written in Turbo Pascal v4; v3 doesn't support unsigned 16-bit integers and produces rather bloated COM files instead of EXE files (COM is normally what you want for a slim executable, but not in this case), and v5 didn't yet exist.  Pool of Radiance v1.3 was compiled with the later version of Turbo Pascal v6; there were two different releases of v6, and the one SSI used is dated 1991.  (If you thought present-day versioning is stupid ... the 1980s and 1990s were much worse.)

This long ago, games were typically written in whatever language the programmers felt like; for instance, in 1980s DOS games SSI used:\
\* Gold Box games (before Dark Queen of Krynn): Turbo Pascal v4 to v6\
\* Phantasie I: non-Microsoft C of some kind\
\* Rings of Zilfin: Turbo Pascal v3\
\* Shard of Spring: Microsoft QuickBasic v3\
\* Star Command: Microsoft QuickBasic v2

Borland did not always put their own company name in every executable its compilers produced; Pool of Radiance v1.3 does say Borland, but anything compiled with Turbo Pascal v4/v5 will not unless the programmers make it so. (Microsoft is more reliable about stamping their company name on everything.)

Quick reference on Turbo Pascal data types: Array:\
\* Indexing can work however a programmer pleases, so long as it is 16-bit; 0-indexing and 1-indexing are both common; 2-indexing, 3-indexing, and 9-indexing all exist here as well.\
\* Multi-dimensional arrays are possible, but ordinarily must be rectangular; any "ragged" multi-dimensional array of the sort used in C++ or most modern programming languages would have to be micromanaged here.\
\* Multi-dimensional arrays are row-major, same as C/C++.\
\* An array does not undergo automatic decay to a pointer as in C; that must be specified by a programmer. Boolean:\
\* 0 is False, 1 is True.  Taken for granted today, but this standard wasn't standard back then; -1 for True was more common then than now.\
\* Takes 1 byte, which may not be the case in other languages. Byte: unsigned 8-bit integer (uint8).  (Not to be confused with a byte.) Char: 8-bit character.\
\* Can be either a Byte or a String of length 1.\
\* It is assumed your code page (normally 437 in English, or 850 for other Western European languages) is a superset of standard ASCII, and that character 219 is a solid block.\
\* Note that an 8-bit Byte is unsigned; a char is not necessarily unsigned in other programming languages. dictionary or HashMap equivalent: Turbo Pascal never had this. File: represents a DOS file handle, with extra information.\
\* May be either text or not.\
\* For File structure, see TPv6PG, p. 143.  Any strings in a File are C strings, not Pascal Strings.\
\* A File takes 256 bytes if opened as text, 128 otherwise.\
\* May never be passed by value; this is the only type in Turbo Pascal that must be passed by reference. floating-point other than Real (Single, Double, Extended): Not used by Pool of Radiance. Integer: signed 16-bit integer (int16). Longint: signed 32-bit integer (int32).  There is no way to express your own unsigned 32-bit integer (uint32) in Turbo Pascal v4/v5/v6 without resorting to inline machine code or floating-point. Object: C++ object equivalent.  SSI can't have used Objects; they didn't exist until Turbo Pascal v5.5.  v6 actually has much of the structure many modern programmers expect. Pointer: pointers accessible to a Turbo Pascal programmer are always far pointers: 32-bit, with 21 bits of actual information.  Internally used pointers may be near pointers. Real: 48-bit floating point; 8-bit exponent, 40-bit little-endian mantissa with most significant bit the sign.  Doesn't adhere to IEEE 754, as Real predates it.  48 bits is the largest an Intel 8088 can handle two of using only registers.  Actually used by the Gold Box games, which is not what most programmers even from the 1990s would expect. Record: C struct equivalent.  The Turbo Pascal compiler is not allowed to reorder Record fields, same as C/C++ compilers.  In x86/x64 architecture, this helps serve as a simple serialization and deserialization mechanism, if you declare your Record/struct as packed; SSI took advantage of this. Set: bitset with maximum of 256 bits; often occupies the maximum 32 bytes. Implemented with brute force, not hash tables (brute force is much faster at this small scale, especially on old hardware). Shortint: signed 8-bit integer (int8).  (A C/C++ short is 16-bit or more.) String:\
\* First byte is string length, followed by string data; maximum length 255.\
\* No null terminator is required.\
\* Thus, chars are 1-indexed, not 0-indexed as in C/C++.\
\* A stack variable that occupies precisely 256 bytes is typically a String. In the Gold Box games, this also applies to variables that take precisely 41 bytes, as the screen width is 40 char.\
\* Pascal strings are faster to handle than C strings, as you don't incur the cost of checking every byte to find the end of the string, but are otherwise more awkward for many many reasons.\
\* Another major problem: Turbo Pascal by default passes strings by value, which means lots of code and time are occupied by repeated String copying.\
\* Additionally awkward: SSI implements multiple additional kinds of strings, including C strings.  C string support was only added in Turbo Pascal v7; SSI had to roll their own C string code. Word: unsigned 16-bit integer (uint16).

All numbers and addresses are little-endian unless otherwise specified; exception: multi-register expressions (e.g., DX:AX) are big-endian.

Bytes are 8-bit unless otherwise specified.  Yes, this is one of those cases where bytes are not necessarily 8-bit.  That's not unusual in games originally written for 8-bit platforms then ported to a 16-bit platform.

The default convention is that integers are unsigned.  This is actually what you generally want for a game on an 8-bit or 16-bit platform, especially in Turbo Pascal.  Unlike Infocom or Microprose, SSI often adheres to that unless it thinks it has good reason not to.  (I wouldn't do this for a non-game, or on a 32-bit platform.)

```text
The default base convention I use:
  Hexadecimal:
    1. addresses
       a. segments
       b. offsets
       c. GBVM addresses (addresses begin with $ if and only if they are GBVM)
    2. opcodes
    3. machine code bytes
  Decimal: everything else (even bit flags)
```

One other point that should be emphasized about Turbo Pascal: it compiles very quickly and works more reliably compared to C, but as a trade-off is prone to producing machine code that is bloated and sluggish; the continual copying of Strings all over the place is the most prominent example of this.  That makes Pascal a superior learning language and makes life easier as a programmer, but if performance matters (which it does here, even with emulation on a modern computer), you're essentially making life easier for yourself but harder for the user.  If you programmed back in the day and wondered why teaching was done in Pascal but actual coding was done in C, you now have some idea why.

Another point that I feel compelled to mention: most of what I've written anywhere in this FAQ is the result of reverse engineering (roughly comparable to what most biologists do -- that's my actual professional training).  It works rather differently from the forward engineering that almost all software engineers do.  The generally reasonable assumptions that software engineers make often do \*not\* apply in reverse.

#### 12.1.3 - File Manifest

This is a list of files included with installed original v1.2 and v1.3.

- v1.0 and v1.1 are not listed because (1) I don't have original copies of those versions; (2) there are substantial differences between v1.1 and v1.2.\
  \* Anything not listed is not necessary for gameplay; the main omissions are POOL.CFG (which varies with the settings you choose) and the default party.\
  \* If no version difference is listed, the file is unchanged between v1.2 and v1.3.\
  \* Timestamps are not listed.  It can be useful as a makeshift means of file ID, and occasionally an older game will use it for this purpose; but here as in many other such cases, the installation executable may set some timestamps itself, and the GOG release does not preserve it.  (Size still works as makeshift file ID; that's similar to using birthdate as a makeshift personal ID.)\
  \* The given SHA-1 hash is an actual good means of file ID.

```text
Filename         Size SHA-1 hash
8X8D1    DAX    9,711 6f5b091c98bdba1433d0d17fac36e3fad38c4664
8X8D2    DAX   12,190 57b6ae10cacea537847c607878dcd45a57d0b6ab
8X8D3    DAX   12,967 ff3c360bcca88b85bd3fc2cad4fc5dae5a9c208d
8X8D4    DAX   14,343 2cb6820322546e47286f05218c3f4b97b65378a5
8X8D5    DAX    5,847 cb17325f6c643d7bff49091b0ea1b1052c4be3ca
8X8D6    DAX   10,285 e9e162928b4ccee9f399495c2dda4412edbe2b96
8X8D7    DAX    9,820 73ee497a92bc9582e4158f10540115b6ded85724
8X8D8    DAX   14,510 8f1c81ee6fb2002e37be076032f8191cba04d021
BACPAC   DAX   11,328 73dbc465eacea1225b9eec9df001098272d8dfb3
BODY1    DAX    4,139 9e58757fed9b57898f73208c8605d6ffb7692588
BODY2    DAX    7,685 008fab15b9f76ba3c6cf14d9e808583224e8fcd7
BODY3    DAX   21,505 782eb379bedc2229462c494267177e8ea55c0c4e
BODY4    DAX    4,185 5f7fa1aebadea2a9ff0a0942378385bf2ca1a5f6
BODY5    DAX    8,230 8d00713ff50891cb630ff5e3e2a75e193ca0a62e
BODY6    DAX    6,545 970425875dd0821f8144a1223841c23ae802e3f8
BODY7    DAX    5,717 0470d917c4e10f809038749dbc08ea6f2ba38c02
BODY8    DAX    3,973 e2ecaa7bb2fe7ded215b63cb4599cf3c22bebb81
CBODY    DAX   23,978 7618d0aa4e02ccc052763fea57eb08a5aa55aee3
CHEAD    DAX    3,442 b46b95c4a5382ccab7f68d548b5dab815a957fa4
COMSPR   DAX    3,612 0e5989b83587fc5d2d0ba2fa332271b56b7996f4
CPIC1    DAX    6,182 ca15b89462dfff73733e4ab563fe20bc4f8df6bb
CPIC2    DAX   11,505 3b979e3e96109764b0b813afdccf95689e6df2b4
CPIC3    DAX    3,150 a278b4d6e8ea2fae7ce493c59d539afdba51f83d
CPIC4    DAX   12,154 df1b114d4176269a2b2901a53dd3a664ca836ec2
CPIC5    DAX    7,779 4d6846184e2d7bba6743db61fe16a87a10e9f2c1
CPIC6    DAX    8,101 bde3cd0e4940ebb3e4955930f2b30f8793046728
CPIC7    DAX    6,178 80c3af5e135c5fff80fed37d573d0470d2222579
CPIC8    DAX   10,325 c0f0870feae3cd1a797654317eb1e1801797eb3d
DUNGCOM  DAX    5,664 47776f0846076205f997c4ad9fb34fd920006829
ECL1     DAX   14,564 7e36ed664db365d64b097d901ee98dcb99867025
ECL2     DAX   19,968 b53792899a7ae9d6bf61520dffdb4eea99085965
ECL3     DAX   24,955 d520b3e3c0e9766230522345c89d8a0e243d3e7a
ECL4     DAX   19,950 eeeff14d43cc48a1191b81f023821395b679cbae
ECL5     DAX   27,914 c97645ee6064ebd200dfdf35f164034ef7cf9639
ECL6     DAX   24,894 d7ba53fafd14e4edc4669782608f8bb4a3a5d5d7
ECL7     DAX   23,574 93f7a73ab33ad2b648c31cb90ebce23e74933074
ECL8     DAX   24,167 5a7630340c55b9ebca2b0de3eb417e3cdba56aea
FINAL5   DAX   36,603 9ac475f2dabd657f99784dfd65178fa7d415da4e
GAME     OVR  203,147 6672d7f0468a35dc4d27dea188d65c1cad49daae (v1.2)
              206,105 31c12ed05c5745459df5e6cbd0369dbcbcf302c5 (v1.3, original)
              206,105 1f59247a85014a49db3263048a5a61c5646dbad4 (v1.3, GOG)
GEO1     DAX    2,619 ed5b0ff5ce50aa97d22595399c1c93f60791f012
GEO2     DAX    2,572 0cb08a06fb0ce76ca486854b63ef3c1165a3d0a6
GEO3     DAX    1,761 364882518030c02a53b65cbf9048fdf9f332646b
GEO4     DAX    2,861 9098aa3f69138c8ef867afc15ff93e14644fae5a
GEO5     DAX    3,612 1754a431c5ce036a0fb4f2683f8fb1517815bcb3
GEO6     DAX    2,324 e766492b67353bdc1dbb9f492635cabff29bd043
GEO7     DAX    3,118 ef8511af4f6addfda91cc7b0a1167653cf763636
GEO8     DAX    4,690 5f456e086e6b7a4b1fabb4d58dbcd6b8b9827a00
HEAD1    DAX    1,863 44f5bafc0030d4afcff36734373f10999b17c6c9
HEAD2    DAX    2,808 03a7839839415c97936031daba619f2b9b66d07e
HEAD3    DAX   12,403 c7f37f6a0c97d21312cdc54f45d5e77dde851602
HEAD4    DAX    1,702 89bba2b937f643a87b7f05deadffffc874833cc9
HEAD5    DAX    6,708 4d24f4c927c35b64dab591003247c991f2e0f6d7
HEAD6    DAX    4,577 a46bbd899f66b96d904bffff96e5392999794872
HEAD7    DAX    6,192 b54ef998a2743e9dfc82f9bf82625d0abca3189b
HEAD8    DAX    1,814 9614ed710af1a9a551516d86ef320f65f3a367cd
ICON     DAX    1,287 25707444919e241310e54d971d4e3e505ffb83c1
ITEM1    DAX    2,785 aa40dedcdaba3bfd05fcaff23c8988808424632b
ITEM2    DAX      632 73991196f80c0afeb069a555d060ab86d199e6e2
ITEM3    DAX    4,687 3fbe2a23f81eb89dfe0199c808797a75d1da89b8
ITEM4    DAX    2,364 bc27df1d47259bf4203a2cb0320d4b84c08efa54
ITEM5    DAX    2,130 d9f1f13893584a3ed8c0535a8f8ab3e570596efd
ITEM6    DAX       27 08c1a2e2f037dfb9fa91b2d1638b9b01b50d1a0d
ITEM7    DAX       81 341b11927880db9055c120c05de2a40088e90b34
ITEM8    DAX      716 251e3e1d3a6c810ac5e89aabb8d723abee8a4a3b
ITEMS           2,050 fc6edcddf095cd0be4bd42d343c496d4b4857f3e
MON1CHA  DAX    1,766 c8a067d50f3fdca0e7b434f51d1f530d62e93185
MON1ITM  DAX      792 f13d20f39764f3e382650147ece3f2aec0c57ee6
MON2CHA  DAX    3,254 f3792d94976bf770e87389fa4b396c605de41c39
MON2ITM  DAX    1,293 59ac1b89f7ee29f62952dd6775e3c78c01b5f4e8
MON2SPC  DAX      150 948414795aa004c26505b4871c0356a6817f176e
MON3CHA  DAX    2,521 178550f8a5065ef04854b1449b55f33ddb8ed337
MON3ITM  DAX    1,329 7528284eb7b3121043e16372bae683f26863628c
MON4CHA  DAX    3,006 b5eed8abedf3ac524a197fb7bc0d199dbfb5345d
MON4ITM  DAX      349 ebf5bccadcd2563e2f9d5eada2530e6438512f1f
MON4SPC  DAX      904 9bbaaa91dd34e45007f3e0d8719b634bbe5d70fc
MON5CHA  DAX    2,377 6559f2f31a88a1c8a5e87d684980d250be6c36b7
MON5ITM  DAX      739 ae0c2dfb3e336144894cedaede22ca0b4d5c5c51
MON5SPC  DAX      238 219360d70edd4fc0c3e0b1f1d337fcc4da062f32
MON6CHA  DAX    2,562 559e9af4e7f227961bff37f94fb6326bb5624242
MON6ITM  DAX      978 2989d8c814e22a946d055d988d4966210024b58a
MON6SPC  DAX      124 912e6d53fd21e11784545cb224d395a2760b443a
MON7CHA  DAX    2,773 e2a66db00b292f409cef4b029b22a64ad35b44a4
MON7ITM  DAX    1,320 1203f60b81fd216fb879c34be05c87f34f4c2782
MON7SPC  DAX       36 2a44e79bde96140e222c6a1aafb50a9e59673c60
MON8CHA  DAX    2,042 4cf47d534e1b6b17678360ffcb41afaa97e4b856
MON8ITM  DAX      350 914aa2bef1a0e76d136d0a2500921a5e417c65ab
MON8SPC  DAX      134 daa9a709101cc5b4abd7435092f66b047e7d989e
PIC1     DAX   36,273 319be96958ad39a9623ddbdc7b070b57286aedcd
PIC2     DAX   71,533 e649a77b9debae9a26cf3a83894dfbe13f9bdddc
PIC3     DAX   15,316 5c9515e94a7b4233deeeebc4c20fc709603c8d12
PIC4     DAX   91,885 945d19cfebf02198b09eac43a07c79380c4973a1
PIC5     DAX   46,750 29435cbe64875a5395dde92c2595e01bf5e373f5
PIC6     DAX   66,888 030e72440b90846c253ebb61e90af99eb709ee39
PIC7     DAX   67,804 e4e831af77f0052277342dc1f2e9681db41af2a5
PIC8     DAX   67,227 ba488f6c20596c2e49cbae53e0a76384dd8af515
RANDCOM  DAX      755 6fc96fec8bb011de1894677f4196c44b9453dc44
SPRIT1   DAX    5,613 76c67529032c9b57bdb4c1ec62e14940a04758b2
SPRIT2   DAX   16,768 0869162ce865b3346b448765394a7aa3bf74daa2
SPRIT3   DAX    6,124 6dcded5561c593b3f64178f65a06cfa2ae0736fb
SPRIT4   DAX   11,176 2cb4561d1995d5b15735d573a8a41ffd4f790afc
SPRIT5   DAX   13,174 311ae2834aafa78b83b505cde6fa4f217778e4ab
SPRIT6   DAX   13,727 23d166cbead3e1715c5481f7789afa62c1f9d76b
SPRIT7   DAX   12,985 2755ef3b7665211d2fc5979f1939c898e6dc5ab5
SPRIT8   DAX   14,853 3038b3a808055a186b441b9187b1f61934cf7672
SQRPACI  DAX   69,788 3351c1eebf0352663bc053a2596eb92c1c88df9b
START    EXE   75,536 bd814a271139ca080c2b2e9d6418f381265f4da7 (v1.2)
               65,231 0640ba4fabdc9120dc89c518fab04e388164e2a2 (v1.3)
TITLE    DAX   33,898 39170f1280b6332e69695fbd8390554c339d1da0
WALLDEF1 DAX    2,147 34dd7128cffc194293ffd70ddcef94c97a58997e
WALLDEF2 DAX    4,044 46fa9788dffc6a1a9a042326da4226a2bb0d1663
WALLDEF3 DAX    4,289 51f750491762fc8264d750e91911855a905524ce
WALLDEF4 DAX    4,956 23a11eaa74da8cfbae2096bf008cfc740970568e
WALLDEF5 DAX    2,121 37bb9622c48e38fafdd6fee60df281e444bc0fc8
WALLDEF6 DAX    3,492 c13682fe7be1d307bf42a796b70d4e1c6a9b9ef1
WALLDEF7 DAX    3,176 09aca6c662c47ff3d3e7311a059e1e018e4edc9f
WALLDEF8 DAX    4,998 21e14240f82dacc0b2d56649e74f03e23563f7f9
WILDCOM  DAX    5,786 f17701ad0612056574e300cd22acd8aec551745c
```

START.EXE (ST.EXE in some distributions; there is no functional difference) and GAME.OVR are the compiled executable.  This is usually one file for either small programs or modern ones; this split, common in DOS, is roughly analogous to living organism's genome being split over multiple chromosomes.

START.EXE and GAME.OVR have the following original timestamps:\
\* v1.2: 1989-05-09 14:30\
\* v1.3: 1992-09-04 03:17

For other files, any digit refers to the disk number.  This is the actual disk number on 8-bit systems (which came on both sides of 4 physical disks; unlike DOS/Windows you have to physically flip over a two-sided floppy disk), which the DOS version still treats as a virtual disk number.

Almost all other files have the extension DAX and are compressed archives; see "DAX File Format" for details.

```text
Data file overview (? is the virtual disk number):
8X8D?    8x8 symbol sets (8X8D1 includes the special case of the game font)
BACPAC   Wilderness map graphics 1
BODY?    Humanoid body graphics
CBODY    Character body combat icons
CHEAD    Character head combat icons
COMSPR   Common combat icons 1
CPIC?    Monster combat icons
DUNGCOM  Dungeon combat map icons
ECL?     ECL scripts (see Script Overview)
FINAL?   Endgame graphics
GEO?     3D maps (see 3D Map Format)
HEAD?    Humanoid head graphics
ICON     Wilderness 2D map party icon
ITEM?    Placed nonrandom item treasure (see Item Format)
ITEMS    Base items (see Base Item Format)
MON?CHA  Monster creature records (see Creature Format)
MON?ITM  Monster item records (see Item Format)
MON?SPC  Monster effect records (see Effect Format)
PIC?     Adventuring graphics
RANDCOM  Common combat icons 2
SPRIT?   Monster adventuring graphics
SQRPACI  Wilderness map graphics 2
TITLE    Title screen
WALLDEF? 3D map graphics
WILDCOM  Wilderness combat map icons
```

All graphics (every file above that does not refer to its format) are at some level image buffers; see Image Buffer Format for details.

#### 12.2.1 - DAX File Format

The DAX file format compresses multiple files in each DAX data archive file, using a form of run-length encoding.

```text
Header:
  * 2 bytes: 16-bit length of the rest of the header
  * Series of 9-byte file descriptors:
       Hex
    Offset  Function
        00  Number of this file (must be unique within this specific DAX)
     01-04  offset of the beginning of the file
     05-06  length of the decompressed file
     07-08  length of the compressed data
```

File (offsets do not count the header): First byte is the run length:\
\* If run length 0...126: Copy the next (run length + 1) bytes to the decompressed file as-is.\
\* If run length 129...255: Treat run length as signed 8-bit, then negate: repeat this number of the succeeding byte.\
\* If run length 127...128: This causes an infinite loop; DAX file contents are expected to be well- behaved once loaded. If there are data left, the next byte is now the new run length.

This isn't very good even by 1988 standards, but it's fast and simple.

##### 12.2.2.1 - Creature Format

This is for both characters (\*.SAV in a saved game, \*.CHA outside the party) and monsters (stored in MON?CHA.DAX).  This also applies both on-disk and in real memory (but not the GBVM).

A \* indicates fields values that are defined, but not supported, by the game. There are no fields for base values of the six stats, unlike all later Gold Box games.  Pool of Radiance resorts to some messy hacks to handle this, which can cause unexpected behavior. For known spells (0x33...0x69), 0 means spell is not known, 1 means spell is known.  The number of the spell description is used in memorized spells (0x17...0x2B). Pointers do not mean anything saved to disk, only in actual memory.

```text
    Hex
 Offset  Function (offsets are in hexadecimal, values are in decimal)
000-00F  Character name (Pascal-encoded)
    010  Strength (current; does not include extraordinary Strength)
    011  Intelligence (current)
    012  Wisdom (current)
    013  Dexterity (current)
    014  Constitution (current)
    015  Charisma (current)
    016  Extraordinary strength (current; only valid when offset 0x10 = 18)
017-02B  Memorized spells (0 means no spell; anything else is a single spell;
         spell can be marked as to be memorized by setting bit 128)
    02C  Camp spell preparation base time in hours
    02D  Base 60 minus THAC0
    02E  Race:
           0 monster
           1 dwarf
           2 elf
           3 gnome
           4 half-elf
           5 halfling
           6* half-orc
           7 human
    02F  Class:
           0 cleric
           1* druid
           2 fighter
           3* paladin
           4* ranger
           5 magic-user
           6 thief
           7* monk
           8 cleric/fighter
           9 cleric/fighter/magic-user
           10* cleric/ranger
           11 cleric/magic-user
           12* cleric/thief
           13 fighter/magic-user
           14 fighter/thief
           15 fighter/magic-user/thief
           16 magic-user/thief
           17* monster
030-031  Age
    032  Maximum hit points
    033  Spell  1: C1 Bless
    034  Spell  2: C1 Curse
    035  Spell  3: C1 Cure Light Wounds
    036  Spell  4: C1 Cause Light Wounds
    037  Spell  5: C1 Detect Magic
    038  Spell  6: C1 Protection from Evil
    039  Spell  7: C1 Protection from Good
    03A  Spell  8: C1 Resist Cold
    03B  Spell  9: M1 Burning Hands
    03C  Spell 10: M1 Charm Person
    03D  Spell 11: M1 Detect Magic
    03E  Spell 12: M1 Enlarge
    03F  Spell 13: M1 Reduce
    040  Spell 14: M1 Friends
    041  Spell 15: M1 Magic Missile
    042  Spell 16: M1 Protection from Evil
    043  Spell 17: M1 Protection from Good
    044  Spell 18: M1 Read Magic
    045  Spell 19: M1 Shield
    046  Spell 20: M1 Shocking Grasp
    047  Spell 21: M1 Sleep
    048  Spell 22: C2 Find Traps
    049  Spell 23: C2 Hold Person
    04A  Spell 24: C2 Resist Fire
    04B  Spell 25: C2 Silence, 15' Radius
    04C  Spell 26: C2 Slow Poison
    04D  Spell 27: C2 Snake Charm
    04E  Spell 28: C2 Spiritual Hammer
    04F  Spell 29: M2 Detect Invisibility
    050  Spell 30: M2 Invisibility
    051  Spell 31: M2 Knock
    052  Spell 32: M2 Mirror Image
    053  Spell 33: M2 Ray of Enfeeblement
    054  Spell 34: M2 Stinking Cloud
    055  Spell 35: M2 Strength
    056  Spell 36: C3 Animate Dead
    057  Spell 37: C3 Cure Blindness
    058  Spell 38: C3 Cause Blindness
    059  Spell 39: C3 Cure Disease
    05A  Spell 40: C3 Cause Disease
    05B  Spell 41: C3 Dispel Magic
    05C  Spell 42: C3 Prayer
    05D  Spell 43: C3 Remove Curse
    05E  Spell 44: C3 Bestow Curse
    05F  Spell 45: M3 Blink
    060  Spell 46: M3 Dispel Magic
    061  Spell 47: M3 Fireball
    062  Spell 48: M3 Haste
    063  Spell 49: M3 Hold Person
    064  Spell 50: M3 Invisibility, 10' Radius
    065  Spell 51: M3 Lightning Bolt
    066  Spell 52: M3 Protection from Evil, 10' Radius
    067  Spell 53: M3 Protection from Good, 10' Radius
    068  Spell 54: M3 Protection from Normal Missiles
    069  Spell 55: M3 Slow
    06A  Spell 56: C7 Restoration
    06B  Sweep attack maximum targets
    06C  Lower 7 bits, icon size (1 = 1x1, 2 = 1x2, 3 = 2x1, 4 = 2x2)
         bit 128 = creature is Large or larger; for internal use only, this is
         set to 0 if the creature is out of play
    06D  Base saving throw vs. paralyzation, poison or death
    06E  Base saving throw vs. petrification or polymorph
    06F  Base saving throw vs. rod, staff or wand
    070  Base saving throw vs. breath weapon
    071  Base saving throw vs. spell
    072  Base movement
    073  Hit dice
    074  Drained levels (normally 0 for PCs, 255 for anything else)
    075  Drained hit points (normally 0 for PCs, 255 for anything else)
    076  Undead turning index (number indicates which line on table)
    077  Thief skill (includes all modifiers): Pick Pockets
    078  Thief skill (includes all modifiers): Open Locks
    079  Thief skill (includes all modifiers): Find/Remove Traps
    07A  Thief skill (includes all modifiers): Move Silently
    07B  Thief skill (includes all modifiers): Hide in Shadows
    07C  Thief skill (includes all modifiers): Hear Noise
    07D  Thief skill (includes all modifiers): Climb Walls
    07E  Thief skill (includes all modifiers): Read Languages
07F-082  Pointer to Effect linked list
    083  (unknown, never referenced, always 255 for monsters)
    084  Morale and NPC status; bit 128 is set if not a PC; 0 for PCs, 255 for
         monsters.  0 (PCs) and 179 can handle money normally.  NPC morale
         equals this minus 128 then divided by 2.  Friendly monsters that are
         not PCs or NPCs have this set to GBVM $6DC6.
    085  NPC treasure share (lower 3 bits only; upper 5 bits unknown and not
         ever referenced to my knowledge)
086-087  (unknown, never referenced, always 0 for monsters)
088-089  Copper coins
08A-08B  Silver coins
08C-08D  Electrum coins
08E-08F  Gold coins
090-091  Platinum coins
092-093  Gems
094-095  Jewelry
    096  Cleric level
    097* Druid level
    098  Fighter level
    099* Paladin level
    09A* Ranger level
    09B  Magic-user level
    09C  Thief level
    09D* Monk level
    09E  Gender:
           0 male
           1 female
    09F  Monster type (there are a few miscategorized monsters):
           0 humanoid
           1 monstrous humanoid
           2 giant
           3 dragon
           4 undead
           7 extra-dimensional
           8 fire-based
           9 cold-based
           10 regenerating
           11 non-snake reptile or amphibian
           12 avian
           14 snake or scorpion
           15 quadruped
           16 insect
           17 generic monster
    0A0  Alignment:
           0 lawful good
           1 lawful neutral
           2 lawful evil
           3 neutral good
           4 true neutral
           5 neutral evil
           6 chaotic good
           7 chaotic neutral
           8 chaotic evil
    0A1  Base number of primary attacks, multiplied by 2
    0A2  Base number of secondary attacks, multiplied by 2
    0A3  Base primary attack number of dice
    0A4  Base secondary attack number of dice
    0A5  Base primary attack dice sides
    0A6  Base secondary attack dice sides
    0A7  Base primary attack bonus damage (without modifiers)
    0A8  Base secondary attack bonus damage (without modifiers)
    0A9  Base 60 minus Armor Class
    0AA  Strength modifiers to-hit and to-damage allowed flag
    0AB  Randomized combat icon (not believed to be actually used)
0AC-0AF  Experience
    0B0  Item usability flags
    0B1  Maximum hit points without Constitution modifiers or "M"odify
    0B2  Cleric 1st level spell slots
    0B3  Cleric 2nd level spell slots
    0B4  Cleric 3rd level spell slots
    0B5  Magic-user 1st level spell slots
    0B6  Magic-user 2nd level spell slots
    0B7  Magic-user 3rd level spell slots
0B8-0B9  Experience award base for defeating
    0BA  Experience award per HP for defeating
    0BB  Portrait head (1...14)
    0BC  Portrait body (1...12)
    0BD  Icon head (0...13)
    0BE  Icon weapon (0...15)
    0BF  Icon animation index (0...25; not meaningful on disk)
    0C0  Icon height (1 = short, 2 = tall)
0C1-0C6  Icon colors
    0C7  Number of inventory items
0C8-0CB  Pointer to inventory (as linked list)
0CC-0CF  Pointer to equipped weapon
0D0-0D3  Pointer to equipped shield
0D4-0D7  Pointer to equipped body armor
0D8-0DB  Pointer to equipped gauntlets
0DC-0DF  Pointer to equipped helm
0E0-0E3  Pointer to equipped belt
0E4-0E7  Pointer to equipped robe
0E8-0EB  Pointer to equipped cloak
0EC-0EF  Pointer to equipped boots
0F0-0F3  Pointer to equipped ring 1
0F4-0F7  Pointer to equipped ring 2
0F8-0FB  Pointer to equipped arrow
0FC-0FF  Pointer to equipped bolt
    100  Hands used
    101  Saving throw bonus
102-103  Encumbrance in coins
104-107  Pointer to next Creature (creatures are organized as linked lists)
108-10B  Pointer to combat information
    10C  Status: (anything not listed here is an effect, not a status)
           0 okay
           1 animated
           2 tempgone
           3 running
           4 unconscious
           5 dying
           6 dead
           7 stoned
           8 gone
    10D  In play flag (mostly synonymous with status is Okay or Animated)
    10E  Hostility flag
    10F  Autocombat flag
    110  Current 60 minus THAC0
    111  Current 60 minus Armor Class
    112  Current 60 minus Armor Class for rear attacks
    113  Primary attacks remaining, multiplied by 2
    114  Secondary attacks remaining, multiplied by 2
    115  Current primary attack number of dice
    116  Current secondary attack number of dice
    117  Current primary attack dice sides
    118  Current secondary attack dice sides
    119  Current primary attack bonus damage
    11A  Current secondary attack bonus damage
    11B  Current hit points
    11C  Current movement
```

##### 12.2.2.2 - Statistics Minima and Maxima Table Format

Each record is 16 bytes.

```text
  Hex
Offs.  Meaning
   00  Strength minimum, male
   01  Strength minimum, female
   02  Strength maximum, male
   03  Strength maximum, female
   04  Extraordinary Strength maximum, male
   05  Extraordinary Strength maximum, female
   06  Intelligence minimum
   07  Intelligence maximum
   08  Wisdom minimum
   09  Wisdom maximum
   0A  Dexterity minimum
   0B  Dexterity maximum
   0C  Constitution minimum
   0D  Constitution maximum
   0E  Charisma minimum
   0F  Charisma maximum
```

##### 12.2.2.3 - Experience and Spells Table Format

Each record is 56 bytes.  Entries are arranged first by level, beginning at level 2, then by class.

- First 32 bytes: 8 int32, for experience required (2...9; -1 means disallowed)\
  \* Last 24 bytes: 8 arrays of 3 uint8, for total spells per level (2...9)

#### 12.2.3 - Effect Format

Each record is 9 bytes; this is for both characters and monsters, and applies both on-disk and in-memory.  On-disk storage is named \*.SPC for characters, and MON?SPC (inside MON?SPC.DAX) for monsters.

```text
  Hex
Offs.  Function (offsets are in hexadecimal, values are in decimal)
   00  Effect ID: (specific spell effects are capitalized)
          1 Bless
          2 Curse
          3 wielding undead slaying weapon
          4 starting to train with Manual of Bodily Health (adds effect 7)
          5 Detect Magic
          6 wielding Flame Tongue weapon (the Flame Tongue sword fails to
            confer this effect)
          7 training with Manual of Modily Health
          8 Protection from Evil (either version)
          9 Protection from Good
         10 Resist Cold
         11 charmed
         12 Enlarge
         13 Reduce
         14 Friends
         15 Slow Poison damage
         16 Read Magic
         17 Shield
         18 gnome THAC0 bonus versus kobolds and goblins
         19 Find Traps
         20 Resist Fire
         21 Silence, 15' Radius
         22 Slow Poison expiration
         23 Spiritual Hammer
         24 see invisibility (works on 25 but not 71)
         25 invisibility
         26 dwarf THAC0 bonus versus half-orcs, goblins, hobgoblins, and orcs
         27 feather falling
         28 Mirror Image
         29 Ray of Enfeeblement
         30 coughing from Stinking Cloud
         31 helplessness (any source other than effects 51...53)
         32 Animate Dead
         33 blind
         34 diseased (causes effects 43 and 44)
         35 affected by allied Prayer
         36 Bestow Curse
         37 blinking
         38 extra strength
         39 hasted
         40 cast Stinking Cloud
         41 Protection from Normal Missiles
         42 slowed
         43 diseased (Strength drain)
         44 diseased (hit point drain)
         45 Protection from Evil, 10' Radius
         46 Protection from Good, 10' Radius
         47 dwarf/gnome AC bonus versus ogres, trolls, ogre magi, giants, and
            titans
         48 gnome AC bonus versus gnolls and bugbears
         49 Prayer
         50 mummy rot heal blocking (blocks most forms of healing; restores 1
            hit point every 10 days)
         51 Snake Charm
         52 held or paralyzed
         53 sleeping
         54 repulsed (unimplemented bronze dragon attack)
         55 poisoned
         56 wearing Ring of Invisibility
         57 mummy rot degeneration (lose 2 points of Charisma every 30 days;
            permanent death after 1d6 months)
         58 immobile
         59 add regeneration upon expiration
         60 unknown, unused
         61 wearing Ring of Fire Resistance
         62 regeneration from Constitution 20+
         63 unknown, unimplemented (must be able to suppress being targeted,
            but a handler doesn't exist)
         64 melee poison attack (unmodified saving throw)
         65 melee poison attack (+4 bonus to saving throw)
         66 melee poison attack (+2 bonus to saving throw)
         67 melee paralysis attack (save or be paralyzed for 2d8 minutes)
         68 melee paralysis attack (does not affect elves)
         69 melee paralysis attack (-2 penalty to saving throw, supposedly)
         70 melee poison attack (-2 penalty to saving throw)
         71 invisible (from dust; detect invisibility does not work on this)
         72 camouflaged (from Cloak of Elvenkind)
         73 rear claw rake (2 additional 2d4 attacks if 2 melee attacks hit)
         74 bite and hold process
         75 blood drained (1d4 damage per round, 12 damage total)
         76 melee blood draining attachment attack (blood drain and hold)
         77 melee bite and hold attack (bite attack holds defender in place)
         78 healed unconscious creature to positive HP during combat
         79 melee fire touch (2d10 additional fire damage)
         80 melee acid attack (1d4 additional acid damage)
         81 dragon fear aura (opponents with 3 or fewer HD must save vs. spell
            or be paralyzed indefinitely; opponents with 4...5 HD must save vs.
            spell or be cursed indefinitely)
         82 mummy fear aura (all opponents must save or be paralyzed; +1 bonus
            to save for party of 6 or more; +2 bonus to save for humans)
         83 petrifying gaze
         84 charming gaze (free Charm Person every round; -2 penalty to save)
         85 melee level-draining attack (1 level)
         86 melee level-draining attack (2 levels)
         87 melee mummy rot attack
         88 electrical breath attack (range 10, 100% chance in first round,
            50% chance thereafter, maximum 3 shots; area of effect as lightning
            bolt, max HP damage, save vs. breath weapon for half damage)
         89 displaced
         90 dwarf/halfling Constitution poison saving throw bonus (applies also
            to paralyzation/death)
         91 immunity to electricity and Magic Missile
         92 unknown, unused
         93 half damage from fire
         94 half damage from blunt or piercing weapons
         95 fighting on after being reduced to -6...0 hit points
         96 immunity to weapons that are neither silver nor magical
         97 dwarf/gnome/halfling Constitution spell/wand saving throw bonus
         98 regenerate 3 hit points per round
         99 keeps fighting after becoming unconscious (gain 1d4+1 minutes of
            95)
        100 troll vulnerability to fire and acid (only works if *all* damage is
            fire or acid); can return from death in 3d6 rounds otherwise
        101 troll add regeneration
        102 troll returning from going down
        103 can assume gaseous form
        104 thri-kreen missile evasion (60% chance of avoiding missile
            attacks)
        105 50% magic resistance (unused)
        106 85% magic resistance
        107 elven 90% resistance to sleep and charm spells
        108 immunity to sleep and charm
        109 immunity to paralysis (Hold Person and wand only)
        110 immunity to cold
        111 immunity to paralysis and poison
        112 immunity to fire
        113 efreeti fire resistance (-1 damage per fire damage die)
        114 half damage from electricity
        115 half damage from piercing or slashing weapons
        116 half damage from magical weapons
        117 vulnerability to holy water
        118 half damage from cold
        119 immunity to non-magical weapons (does not apply if attacker is not
            a PC race and has 4+ HD)
        120 boulder evasion (50% chance of avoiding thrown boulders)
        121 anhkheg acid squirt attack (25% chance of happening, max range 3,
            8d4 damage that isn't actually acid damage, save vs. breath weapon
            for half damage)
        122 mummy vulnerability to fire (magic or fire does +1 damage per die;
            3d8 damage from flasks of oil)
        123 immunity to weapons that are neither silver (half damage) nor
            magical
        124 half-elven 30% resistance to sleep and charm spells
        125 immunity to sleep, charm, paralysis, and poison
        126 suppressible gaze attack
        127 reflectable gaze
01-02 uint16 minutes remaining of effect (0 for permanent); exception:
         75 (blood drain): upper 4 bits of lower byte represent blood drain
            damage remaining
   03 255 indicates nothing special except immunity to Dispel Magic; if not:
      * If Strength-modifying effect (effect ID 12 or 38):
        If base Strength is 18, extraordinary Strength + 1
        If not, base Strength + 100
        Add 128 if this effect is weaker than another Strength-modifying effect
      * lower 4 bits are usually spellcasting level, for Dispel Magic.
        Exceptions (other than Strength effects):
          14 (Friends): base Charisma score
          28 (Mirror Image): number of images remaining
          75 (blood drain): index of target creature in creature array
      * upper 4 bits (for other than Strength effects):
          11 (charmed):
              bit 16 unknown (unreferenced)
              bit 32 flag for skipping applying new flags when applying effect
              bit 64 original hostility flag
          32 (Animate Dead):
              bit 16 original hostility flag
          39 (hasted):
              bit 16 aging effect applied flag
          40 (cast Stinking Cloud): Stinking Cloud index
          49 (Prayer):
              bit 16 hostility flag of caster
          57 (mummy rot degeneration): months remaining to live
          89 (displaced):
              bit 16 displacement attack prevention has triggered
      Dispel Magic checks the lower 4 bits if this isn't 255, which can cause
      unexpected behavior.
   04 Boolean if removing effect calls effect handler
05-08 Pointer to next Effect (a creature's effects are a linked list); not
      meaningful when stored on disk

Effects may be triggered given a condition type:
  0 suppress free actions (126)
  1 suppress being targeted (25, 37, 63, 71)
  2 attacker doing damage with primary attack (68, 73, 76, 77, 79, 80, 85...87)
  3 attacker doing damage with secondary attack (64...70, 79, 85...87)
  4 attacker has inflicted weapon damage (3, 6, 29)
  5 defender has taken weapon damage (28, 41, 60, 94, 96, 101, 104, 115...117,
    119, 120, 122, 123)
  6 damaged by non-weapon (10, 17, 20, 28, 60, 61, 90, 93, 101, 105, 106,
    112...114, 118, 122)
  7 helpless (31, 51, 52, 53)
  8 start of combat (56, 72, 81, 82, 89, 99)
  9 immune to effect (105...112, 124, 125)
 10 attacking with THAC0 roll (1...3, 6, 18, 26, 33, 36, 49)
 11 affects Armor Class (8, 9, 17, 30, 33, 45, 46)
 12 affects saving throw (8...10, 17, 20, 33, 36, 45, 46, 49, 61, 90, 97, 111,
    125)
 13 reduced to 0 HP (75, 76, 99, 100, 103)
 14 free actions (83, 84, 88, 121)
 15 start of combat action (11, 21, 30, 74, 75)
 16 defending against THAC0 roll (25, 37, 47, 48, 71, 89)
 17 affects morale (1, 2, 11)
 18 affects movement (39, 42, 58)
 19 end of combat round (11, 23, 56, 72, 98)
```

##### 12.2.4.1 - Item Format

This is for all of characters (\*.ITM), placed treasures (inside ITEM?.DAX), and monsters (inside MON?ITM.DAX).

Each item record is 63 bytes.

```text
  Hex
Offs.  Function (offsets are in hexadecimal, values are in decimal)
00-28  Display name (Pascal String, lowercase OK)
   29  Boolean 0 for any Item (see String Linked List Member Format)
2A-2D  Pointer to next Item (inventories are linked lists in memory); not
       meaningful when stored on disk
   2E  uint8 Type
   2F  uint8 Identified name component 3
   30  uint8 Identified name component 2
   31  uint8 Identified name component 1
   32  int8 Magical bonus
   33  int8 Saving throw bonus
   34  Boolean Equipped (i.e., 0 = unequipped, 1 = equipped)
   35  uint8 Unidentified name components bitmask
   36  Boolean Cursed (i.e., 0 = uncursed, 1 = cursed)
37-38  uint16 Weight in coins
   39  uint8 Quantity (0 = single item that does not stack)
3A-3B  uint16 Item value in gold pieces
3C-3E  Properties:
         If item is scroll: 1...56 are spells (as in Creature File Format); if
           bit 128 is turned on, that spell is flagged for scribing
         If item is any other magical consumable:
           3C = number of charges
           3D = effect (if 80...90: subtract 23 for spell ID):
                 3 Potion of Extra Healing
                47 Wand of Fireballs
                51 Wand of Lightning (Bolt)
                80 Potion of Speed
                81 Keoghtum's Ointment
                82 Potion of Giant Strength
                83 Javelin of Lightning
                84 Wand of Paralyzation
                85 Potion of Healing
                86 Dust of Disappearance
                87 Necklace of Missiles
                88 Wand of Magic Missiles
                89 unknown unimplemented item
                90 Manual of Bodily Health
         Otherwise, check 3E (if not stated otherwise, confers any effect in
           3D if it is not 0):
           129 Ring of Fire Resistance
           131 Gauntlets of Ogre Power
           132 Aligned weapon; must have an alignment equal to the lower 4
               bits of 3D, or take damage equal to the upper 4 bits of 3D
           133 Cloak of Displacement
           134 Cloak of Elvenkind
           135 boulder
           136 Undead slaying weapon
           137 Spiritual Hammer
           139 Ring of Invisibility
```

##### 12.2.4.2 - Base Item Format

Base items are in the file named ITEMS, which has a 2-byte header (not ever referenced in any fashion), followed by an array of 16-byte base item records:

```text
  Hex
Offs.  Function (offsets are in hexadecimal, values are in decimal)
   00  uint8 Slot:
          0 main hand
          1 off hand (shield, mirror, or non-Bane holy symbol)
          2 body armor
          3 gauntlets
          4 helm
          5 belt or necklace
          6 robe
          7 cloak
          8 boots
          9 ring
         10 miscellaneous (including ammunition)
         11 magic-user scroll
         12 clerical scroll
         74 Leather Holy Symbol of Bane
         75 Brass Key
         77 bracers
         78 wand
         80 potion
         82 Efreeti Bottle
         91 Pass
   01  uint8 Hands required to use
   02  uint8 Damage vs. large, dice number
   03  uint8 Damage vs. large, dice sides
   04  int8 Damage vs. large, bonus
   05  uint8 Rate of fire for ranged weapons (multiplied by 2)
   06  uint8 AC adjustment descriptor: If 178 or higher, body armor or bracers
         bonus equal to the excess.  If not, but is 128 or higher, other AC
         bonus equal to the excess.  Values below 128 are ignored; an item must
         have an unignored value here to be eligible for a saving throw
         modifier.
   07  uint8 Weapon type:
           0 slashing
           1 piercing
         128 bashing
   08  unknown (not ever used to my knowledge)
   09  uint8 Damage vs. small/medium, dice number
   0A  uint8 Damage vs. small/medium, dice sides
   0B  int8 Damage vs. small/medium, bonus
   0C  uint8 Range of ranged weapon (exclusive)
   0D  uint8 Class usability bitmask:
         bit 1 magic-user
         bit 2 cleric
         bit 4 thief
         bit 8 fighter
         bit 16* druid
         bit 32* monk
         bit 64* paladin
         bit 128* ranger
   0E  uint8 Weapon properties bitmask:
         bit 1 shoots arrows
         bit 2 Dexterity missile bonus applies to weapon to-hit
         bit 4 Strength bonus applies both to weapon to-hit and weapon damage
         bit 8 AI will consider as primary ranged weapon
         bit 16 thrown
         bit 128 shoots bolts
   0F  unknown (always 0; suspected to be byte alignment)
```

##### 12.2.4.3 - Random Item Array Format

Every integer is 16-bit integer, even if it is 8-bit in the regular item format, and gets copied to the appropriate item offsets.

```text
  Hex  Item
Offs. Offs.  Function
00-01    2F  Identified name component 3
02-03    30  Identified name component 2
04-05    31  Identified name component 1
06-07 37-38  Weight in coins
08-09 3A-3B  Item value in gold pieces
0A-0B    3C  Property 1
0C-0D    3D  Property 2
0E-0F    3E  Property 3
```

The following magic numbers (in decimal) are used both to calculate pointers into the random item array and to distinguish randomly generated items:

```text
  1 Potion of Extra Healing
  9 Potion of Giant Strength
 17 Potion of Healing
 25 Potion of Speed
 33 Scroll of Restoring Levels (code to generate randomly does not exist)
 41 Ring of Feather Falling
 49 Wand of Lightning (code to generate randomly cannot be reached)
 57 Wand of Magic Missiles
 65 Wand of Paralyzation
 73 Gauntlets of Ogre Power (code to generate randomly cannot be reached)
 81 Keoghtum's Ointment
 89 Necklace of Missiles
 97 Cloak of Displacement
105 Javelin of Lightning (code to generate randomly cannot be reached)
113 Wand of Fireballs
121 Ring of Fire Resistance
129 Ring of Invisibility
137 Bag of Holding
145 Cloak of Elvenkind
```

##### 12.2.5.1 - 3D Map Format

The 3D maps are in GEO?.DAX, and are 1026 bytes.  It has a 2-byte header that is always ignored, and is loaded to the reserved memory pointed to by DS:6A5C.

Each 3D map is a 16\*16 array of 4-byte records:

```text
  Hex
Offs.  Meaning (values are in decimal)
   00  Walls (north, east)
   01  Walls (south, west)
       A wall is a 4-bit integer.
   02  Event (0...255)
   03  Barriers for each direction (north, east, south, west)
       A barrier is a 2-bit integer:
         0 Impassable
         1 Passable
         2 Easy-to-open barred door
         3 Hard-to-open barred door
```

##### 12.2.5.2 - Wilderness Map Special Location Format

For wilderness icons that require plot conditions to appear.

Each record is 6 bytes.

```text
  Hex
Offs.  Meaning (values are in decimal)
00-01  Wilderness X-coordinate
02-03  Wilderness Y-coordinate
04-05  Wilderness tile ID
```

##### 12.2.6.1 - Combat Information Format

Each record is 22 bytes.

```text
  Hex
Offs.  Meaning (values are in decimal)
   00  uint8 Current spell ID being cast (0 = no spell)
   01  Boolean Casting allowed flag
   02  Boolean Item use allowed flag (applies only to AI)
   03  int8 initiative
   04  uint8 1 = primary attack, 2 = secondary attack
   05  unknown
   06  Movement times 2
   07  Boolean Guarding flag
   08  Boolean Made attack this round flag (not necessarily done this round)
   09  uint8 direction (0...7; I don't think this can be 8 or 255)
0A-0D  Pointer to other creature
   0E  uint8 Negative hit points
   0F  unknown
   10  Boolean Is turned by cleric flag
   11  Boolean Used turn undead this combat flag
   12  unknown
   13  Boolean Not PC or NPC flag
   14  Boolean Fleeing flag
   15  unknown (something to do with creature AI)
```

##### 12.2.6.2 - Combat Arena Format

This describes the combat arena aside from in-play creatures.  The separate 50\*25 array at DS:60DB has creature indices.

Each record is 1257 bytes.

```text
  Hex
Offs.  Meaning (values are in decimal)
00-01  unknown
   02  int8 Focus X-coordinate (0...49)
   03  int8 Focus Y-coordinate (0...24)
   04  Boolean unknown
   05  uint8 Focus icon size (1...4), actual creature not required
   06  unknown 8-bit
  07+  uint8 Combat unknown 1 index as 50*25 array; known values:
         31 PC/NPC on battlefield but out of play
```

##### 12.2.6.2 - Combat Arena Location Format

Each record is 4 bytes.

```text
  Hex
Offs.  Meaning (values are in decimal)
   00  int8 X-coordinate (0...49), upper left for creatures taking >1 tile
   01  int8 Y-coordinate (0...24), upper left for creatures taking >1 tile
   02  unknown
   03  uint8 Icon size (1...4 or 0 for out of play)
```

##### 12.2.6.4 - Combat Target Data Format

Each record is 3 bytes.

```text
  Hex
Offs.  Meaning (values are in decimal)
   00  uint8 Creature index
   01  uint8 Range times 2
   02  unknown
```

##### 12.2.6.5 - Combat Unknown 1 Format

This is a constant array stored at DS:2748.

Each record is 4 bytes.

```text
  Hex
Offs.  Meaning (values are in decimal)
   00  uint8 unknown (only possible values are 1 and 255; strongly suspected
       that 1 means passable and 255 means impassable, but I don't think it's
       only that, otherwise SSI would have just used a Boolean)
   01  uint8 unknown (always 0)
   02  uint8 unknown (always either 0 or 2)
   03  uint8 Tile ID
```

##### 12.2.6.6 - Combat Unknown 2 Format

Each record is 26 bytes.

```text
  Hex
Offs.  Meaning (values are in decimal)
00-01  int16 X-coordinate A
02-03  int16 Y-coordinate A
04-05  int16 X-coordinate B
06-07  int16 Y-coordinate B
08-09  unknown 16-bit
0A-0B  int16 absolute value of (B - A) X-coordinate
0C-0D  int16 absolute value of (B - A) Y-coordinate
0E-0F  unknown 16-bit
10-11  unknown 16-bit
   12  int8 signum of (B - A) X-coordinate
   13  int8 signum of (B - A) Y-coordinate
14-15  unknown 16-bit
16-17  unknown 16-bit
   18  non-Boolean 8-bit
   19  unknown 8-bit
```

##### 12.2.6.7 - Combat Downed Character Format

Each record is 7 bytes.

```text
  Hex
Offs.  Meaning (values are in decimal)
00-03  Pointer to Creature
   04  int8 X-coordinate
   05  int8 Y-coordinate
   06  uint8 Combat unknown 1 array index
```

##### 12.2.6.8 - Stinking Cloud Format

Each record is 19 bytes.

```text
  Hex
Offs.  Meaning
00-03  Pointer to Creature who cast this Stinking Cloud
04-07  Pointer to next Stinking Cloud (these are stored as a linked list)
08-0B  unknown 8-bit non-Boolean array, 1-indexed, size 4
0C-0F  cloud exists Boolean array, 1-indexed, size 4
   10  int8 Combat arena upper left X-coordinate (0...49)
   11  int8 Combat arena upper left Y-coordinate (0...24)
   12  uint8 index
```

A Stinking Cloud does not contain information about its expiration; that is handled by the expiration of an effect upon the caster.

#### 12.2.7 - Spell Format

Each record is 16 bytes.

```text
  Hex
Offs.  Meaning (values are in decimal)
   00  Type:
         0 clerical
         1 magic-user
         2 item
   01  Level of spell
   02  If 255, requires an attack roll; otherwise fixed range
   03  Variable range (multiply by spellcasting level)
   04  Fixed duration
   05  Variable duration (multiply by spellcasting level)
   06  Area of effect (may be adjusted by spell handler):
         0 caster
         4 1 target
         5 up to 2 targets
         6 up to 3 targets
         7 up to 4 targets
         8 any tile within line of sight
         9 diameter 3
        10 diameter 5
        11 diameter 7
       240 no limit to area; scales to caster level
   07  Target:
         0 combat
         1 caster
         2 any party member
         4 whole party
   08  Saving throw success result:
         0 no save allowed
         1 negate
         2 half damage
   09  Saving throw used:
         0 paralyzation, poison or death
         1 petrification or polymorph
         2 rod, staff or wand
         3 breath weapon
         4 spell
   0A  Effect added by spell (0 for none)
   0B  When spell can be cast:
         0 non-combat only
         1 combat only
         2 either
   0C  Spellcasting time
   0D  AI priority (0...7; higher is more likely, 0 is never cast by AI)
   0E  Boolean 1 if the spell is offensive, 0 otherwise
   0F  minimum number of targets required for the AI to cast spell
```

#### 12.2.8 - String Linked List Member Format

Each record is 46 bytes.  The String and the Pointer to the next String are in the same locations as in the Item record, so an Item linked list may be read as a String linked list.

```text
 Hex
Offs.  Meaning
00-28  String
   29  Boolean title flag
2A-2D  Pointer to next String list member
```

##### 12.2.9.1 - Image Buffer Format

Each record is 23 bytes plus the size of the image data.

```text
  Hex
Offs.  Meaning
00-01  Height of image in pixels
02-03  Width of image in chars (multiply by 8 for pixels)
04-05  unknown 16-bit
06-07  unknown 16-bit
   08  Images in buffer
09-10  Color map (EGA 16-color to CGA 4-color, as array of 16 nibbles)
11-12  Bytes in one image
13-16  Pointer to extra transparency space (default nil)
  17+  Image data
```

The size of the base storage space is height \* width \* images \* (2 for CGA, 4 for EGA/Tandy graphics).  The memory allocation request is that plus 23.

If extra transparency space exists, it is equal to base storage for CGA/Tandy, or 1/4 of base storage for EGA.  Bitmasks are negative bitmasks directly applied to video memory writes.

For CGA, raw image data are converted to 4-color CGA using the color map, with any transparent color set to 0.  There is no correction for CGA interlacing (which is handled elsewhere), but entire rows can be copied as-is to CGA video memory.

For EGA, raw image data have any transparent color set to 0, and blocks of 8 pixels are converted into 4 bytes of bit plane data; one byte is copied at a time to EGA video memory.  (So 8 pixels of bit plane data at a time; not an entire row of bit plane data all at once.)

Tandy graphics are simpler than either CGA or EGA and only require correction for transparency.

If MCGA 320x200x256 support existed, it would be simpler than any of the above.

For images loaded from a file into an image buffer, this partial transformation is done right away so the computations required are signficantly reduced.  I don't believe the color map does anything at all after this.

An icon animation has two image buffers that are only animated actively as the focus of the action.  Their size must be a multiple of 24 pixels in both dimensions.

A tile set image buffer has multiple individual tile graphics.

##### 12.2.9.2 - Animation Data Format

Each record is 66 bytes.  Unlike an icon animation, this can handle up to 8 frames, and may be animated passively in the background.  A frame must be the size of the 3D window view (88x88 pixels).

```text
  Hes
Offs.  Meaning
   00  Number of frames in animation (maximum 8)
   01  Current frame (1-indexed)
02-41  Array of 8-byte subrecords, size 8:
       00-03 Duration
       04-07 Pointer to image buffer
```

#### 12.2.10 - Copy Protection Format

Each record is 21 bytes.

```text
  Hex
Offs.  Meaning
00-06  Answer
07-08  Espruar rune
09-0A  Dethek rune (255 = do not print this character)
0B-14  Path
```

### 12.5 - Save File Format

```text
The save game procedure first assures the GBVM is up-to-date:
  * DS:6AB2...6AB3 -> GBVM $4AF9
  * DS:6AB6...6AB7 -> GBVM $4AFA
  * DS:6ABA...6ABB -> GBVM $4AFB
  * DS:6AB4...6AB5 -> GBVM $4AFC
  * DS:6AB6...6AB7 -> GBVM $4AFD
  * DS:6ABA...6ABB -> GBVM $4AFE
  * DS:49E2        -> GBVM $49FC
  * DS:49F5        -> GBVM $49FF bit 1
  * DS:49F6        -> GBVM $49FF bit 2
  * DS:5376        -> GBVM $6E12

It then performs the following writes to SAVGAM?.DAT (? is the save letter):
  Bytes  Description
      1  current virtual disk number (should be the same as GBVM $6E12)
   2048  GBVM $4900...4CFF (16-bit bytes)
   2048  GBVM $6B00...6EFF (16-bit bytes)
   1024  GBVM $9700...98FF (16-bit bytes)
   7680  GBVM $9900...B6FF (8-bit bytes)
      5  GBVM $C04B...C04F (8-bit bytes)
      1  DS:49FA party location type
      1  DS:49F3 interface state
      1  party size (should be the same as GBVM $6E3E)
    328  size-8 array of length-40 Strings CHRDAT?# (# is character index)
  -----
  13137
```

Characters are saved to CHRDAT?#.SAV by writing the 285-byte character record as-is.

Items are saved to CHRDAT?#.ITM by writing every 63-byte item record as-is, one after another.

Effects are saved to CHRDAT?#.SPC by writing every 9-byte effect record as-is, one after another.

The most prominent data that are not saved are anything related to the state of barred doors.  The save game file includes the entire current ECL script; I don't know what SSI's justification for that is.

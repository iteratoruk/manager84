   10 MODE 7
   20 HIMEM=&5C00
   30 DIM K%(21)
   40 FOR I%=308 TO 417:I%?HIMEM=0:NEXT
   50 PRINT "PRESS SPACE TO KICK OFF"
   60 *FX15,1
   70 REPEAT UNTIL GET=32
   80 S%=RND(-TIME)
   90 PROCfixture(0)
  100 PROCmatch(H$,H%,V$,V%)
  110 *FX15,1
  120 REPEAT UNTIL GET=32
  130 CLS:PROCscore(5):PROCrecord(0)
  140 FOR F%=1 TO 10
  150 PROCfixture(F%)
  160 PROCkickoff
  170 FOR M%=1 TO 90
  180 IF FNscored(H%) A%=A%+1
  190 IF FNscored(V%) B%=B%+1
  200 NEXT
  210 PROCscore(F%+(F%<6)):PROCrecord(F%)
  220 NEXT
  230 PRINT '"PRESS SPACE FOR THE TABLE"
  240 *FX15,1
  250 REPEAT UNTIL GET=32
  260 PROCtable
  270 END
  280 DEF PROCmatch(H$,H%,V$,V%)
  290 CLS
  300 PROCkickoff
  310 R%=4
  320 PROCscore(2)
  330 FOR M%=1 TO 90
  340 T%=TIME
  350 PRINT TAB(0,0);"MINUTE ";M%
  360 IF FNscored(H%) A%=A%+1:PROCgoal(H$)
  370 IF FNscored(V%) B%=B%+1:PROCgoal(V$)
  380 REPEAT UNTIL TIME>=T%+50
  390 NEXT
  400 PRINT TAB(0,0);"FULL TIME"
  410 ENDPROC
  420 DEF PROCkickoff
  430 A%=0:B%=0:K%=30*(H%+V%)
  440 ENDPROC
  450 DEF FNscored(N%)=RND(K%)<=N%
  460 DEF PROCgoal(C$)
  470 PRINT TAB(0,R%);M%;" ";C$
  480 R%=R%+1
  490 PROCscore(2)
  500 ENDPROC
  510 DEF PROCscore(Y%)
  520 PRINT TAB(0,Y%);H$;" ";A%;" ";V$;" ";B%
  530 ENDPROC
  540 DEF PROCfixture(F%)
  550 P%=FNclub(F%*2):H$=FNname:H%=P%?12
  560 P%=FNclub(F%*2+1):V$=FNname:V%=P%?12
  570 ENDPROC
  580 DEF FNclub(I%)=HIMEM+13*I%?(HIMEM+286)
  590 DEF FNname
  600 LOCAL I%,N$
  610 FOR I%=0 TO 11:N$=N$+CHR$(P%?I%):NEXT
  620 =N$
  630 DEF PROCrecord(F%)
  640 PROCtotal(F%*2,A%,B%)
  650 PROCtotal(F%*2+1,B%,A%)
  660 ENDPROC
  670 DEF PROCtotal(I%,G%,L%)
  680 LOCAL T%
  690 T%=HIMEM+308+5*I%?(HIMEM+286)
  700 I%=1-SGN(G%-L%)
  710 T%?I%=T%?I%+1
  720 T%?3=T%?3+G%
  730 T%?4=T%?4+L%
  740 ENDPROC
  750 DEF PROCtable
  760 CLS
  770 PRINT TAB(18);"P  W  D  L  F  A PTS"
  780 FOR C%=0 TO 21
  790 T%=HIMEM+308+5*C%
  800 K%(C%)=((3*?T%+T%?1)*256+128+T%?3-T%?4)*256+T%?3
  810 NEXT
  820 @%=&903
  830 FOR R%=1 TO 22
  840 J%=0
  850 FOR C%=1 TO 21
  860 IF K%(C%)>K%(J%) J%=C%
  870 NEXT
  880 K%(J%)=-1
  890 P%=HIMEM+13*J%:T%=HIMEM+308+5*J%
  900 W%=?T%:D%=T%?1:L%=T%?2
  910 PRINT R% " " FNname W%+D%+L% W% D% L% T%?3 T%?4 3*W%+D%
  920 NEXT
  930 @%=&90A
  940 ENDPROC

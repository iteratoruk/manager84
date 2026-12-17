   10 MODE 7
   20 HIMEM=&5C00
   30 DIM K%(21)
   40 PRINT "PRESS SPACE TO KICK OFF"
   50 *FX15,1
   60 REPEAT UNTIL GET=32
   70 S%=RND(-TIME)
   80 PROCfixture(0)
   90 PROCmatch(H$,H%,V$,V%)
  100 *FX15,1
  110 REPEAT UNTIL GET=32
  120 CLS:PROCscore(5):PROCrecord(0)
  130 FOR F%=1 TO 10
  140 PROCfixture(F%)
  150 PROCkickoff
  160 FOR M%=1 TO 90
  170 IF FNscored(H%) A%=A%+1
  180 IF FNscored(V%) B%=B%+1
  190 NEXT
  200 PROCscore(F%+(F%<6)):PROCrecord(F%)
  210 NEXT
  220 PRINT '"PRESS SPACE FOR THE TABLE"
  230 *FX15,1
  240 REPEAT UNTIL GET=32
  250 PROCtable
  260 END
  270 DEF PROCmatch(H$,H%,V$,V%)
  280 CLS
  290 PROCkickoff
  300 R%=4
  310 PROCscore(2)
  320 FOR M%=1 TO 90
  330 T%=TIME
  340 PRINT TAB(0,0);"MINUTE ";M%
  350 IF FNscored(H%) A%=A%+1:PROCgoal(H$)
  360 IF FNscored(V%) B%=B%+1:PROCgoal(V$)
  370 REPEAT UNTIL TIME>=T%+50
  380 NEXT
  390 PRINT TAB(0,0);"FULL TIME"
  400 ENDPROC
  410 DEF PROCkickoff
  420 A%=0:B%=0:K%=30*(H%+V%)
  430 ENDPROC
  440 DEF FNscored(N%)=RND(K%)<=N%
  450 DEF PROCgoal(C$)
  460 PRINT TAB(0,R%);M%;" ";C$
  470 R%=R%+1
  480 PROCscore(2)
  490 ENDPROC
  500 DEF PROCscore(Y%)
  510 PRINT TAB(0,Y%);H$;" ";A%;" ";V$;" ";B%
  520 ENDPROC
  530 DEF PROCfixture(F%)
  540 P%=FNclub(F%*2):H$=FNname:H%=P%?12
  550 P%=FNclub(F%*2+1):V$=FNname:V%=P%?12
  560 ENDPROC
  570 DEF FNclub(I%)=HIMEM+13*I%?(HIMEM+286)
  580 DEF FNname
  590 LOCAL I%,N$
  600 FOR I%=0 TO 11:N$=N$+CHR$(P%?I%):NEXT
  610 =N$
  620 DEF PROCrecord(F%)
  630 PROCtotal(F%*2,A%,B%)
  640 PROCtotal(F%*2+1,B%,A%)
  650 ENDPROC
  660 DEF PROCtotal(I%,G%,L%)
  670 LOCAL T%
  680 T%=HIMEM+308+5*I%?(HIMEM+286)
  690 I%=1-SGN(G%-L%)
  700 T%?I%=T%?I%+1
  710 T%?3=T%?3+G%
  720 T%?4=T%?4+L%
  730 ENDPROC
  740 DEF PROCtable
  750 CLS
  760 PRINT TAB(18);"P  W  D  L  F  A PTS"
  770 FOR C%=0 TO 21
  780 T%=HIMEM+308+5*C%
  790 K%(C%)=((3*?T%+T%?1)*256+128+T%?3-T%?4)*256+T%?3
  800 NEXT
  810 @%=&903
  820 FOR R%=1 TO 22
  830 J%=0
  840 FOR C%=1 TO 21
  850 IF K%(C%)>K%(J%) J%=C%
  860 NEXT
  870 K%(J%)=-1
  880 P%=HIMEM+13*J%:T%=HIMEM+308+5*J%
  890 W%=?T%:D%=T%?1:L%=T%?2
  900 PRINT R% " " FNname W%+D%+L% W% D% L% T%?3 T%?4 3*W%+D%
  910 NEXT
  920 @%=&90A
  930 ENDPROC

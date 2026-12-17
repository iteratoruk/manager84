   10 MODE 7
   20 HIMEM=&5C00
   30 PRINT "PRESS SPACE TO KICK OFF"
   40 *FX15,1
   50 REPEAT UNTIL GET=32
   60 S%=RND(-TIME)
   70 PROCfixture(0)
   80 PROCmatch(H$,H%,V$,V%)
   90 *FX15,1
  100 REPEAT UNTIL GET=32
  110 CLS:PROCscore(5):PROCrecord(0)
  120 FOR F%=1 TO 10
  130 PROCfixture(F%)
  140 PROCkickoff
  150 FOR M%=1 TO 90
  160 IF FNscored(H%) A%=A%+1
  170 IF FNscored(V%) B%=B%+1
  180 NEXT
  190 PROCscore(F%+(F%<6)):PROCrecord(F%)
  200 NEXT
  210 PRINT '"PRESS SPACE FOR THE TABLE"
  220 *FX15,1
  230 REPEAT UNTIL GET=32
  240 PROCtable
  250 END
  260 DEF PROCmatch(H$,H%,V$,V%)
  270 CLS
  280 PROCkickoff
  290 R%=4
  300 PROCscore(2)
  310 FOR M%=1 TO 90
  320 T%=TIME
  330 PRINT TAB(0,0);"MINUTE ";M%
  340 IF FNscored(H%) A%=A%+1:PROCgoal(H$)
  350 IF FNscored(V%) B%=B%+1:PROCgoal(V$)
  360 REPEAT UNTIL TIME>=T%+50
  370 NEXT
  380 PRINT TAB(0,0);"FULL TIME"
  390 ENDPROC
  400 DEF PROCkickoff
  410 A%=0:B%=0:K%=30*(H%+V%)
  420 ENDPROC
  430 DEF FNscored(N%)=RND(K%)<=N%
  440 DEF PROCgoal(C$)
  450 PRINT TAB(0,R%);M%;" ";C$
  460 R%=R%+1
  470 PROCscore(2)
  480 ENDPROC
  490 DEF PROCscore(Y%)
  500 PRINT TAB(0,Y%);H$;" ";A%;" ";V$;" ";B%
  510 ENDPROC
  520 DEF PROCfixture(F%)
  530 P%=FNclub(F%*2):H$=FNname:H%=P%?12
  540 P%=FNclub(F%*2+1):V$=FNname:V%=P%?12
  550 ENDPROC
  560 DEF FNclub(I%)=HIMEM+13*I%?(HIMEM+286)
  570 DEF FNname
  580 LOCAL I%,N$
  590 FOR I%=0 TO 11:N$=N$+CHR$(P%?I%):NEXT
  600 =N$
  610 DEF PROCrecord(F%)
  620 PROCtotal(F%*2,A%,B%)
  630 PROCtotal(F%*2+1,B%,A%)
  640 ENDPROC
  650 DEF PROCtotal(I%,G%,L%)
  660 LOCAL T%
  670 T%=HIMEM+308+5*I%?(HIMEM+286)
  680 I%=1-SGN(G%-L%)
  690 T%?I%=T%?I%+1
  700 T%?3=T%?3+G%
  710 T%?4=T%?4+L%
  720 ENDPROC
  730 DEF PROCtable
  740 CLS
  750 PRINT TAB(18);"P  W  D  L  F  A PTS"
  760 @%=&903
  770 FOR C%=0 TO 21
  780 P%=HIMEM+13*C%:T%=HIMEM+308+5*C%
  790 W%=?T%:D%=T%?1:L%=T%?2
  800 PRINT C%+1 " " FNname W%+D%+L% W% D% L% T%?3 T%?4 3*W%+D%
  810 NEXT
  820 @%=&90A
  830 ENDPROC
